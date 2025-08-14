// Business logic for borrowing/returning books and listing loans using Prisma.
import { addDays, isAfter, startOfDay } from "date-fns";
import { PrismaClient } from "@prisma/client";

export default class BorrowingService {
  constructor(private prisma: PrismaClient) {}

  async borrowBook(bookId: number, borrowerId: number, days: number = 14) {
    // Use transaction to ensure data consistency
    return await this.prisma.$transaction(async (tx) => {
      // Check if book exists and is available
      const book = await tx.book.findUnique({
        where: { id: bookId },
        select: { id: true, title: true, availableQuantity: true },
      });

      if (!book) {
        throw new Error("Book not found");
      }

      if (book.availableQuantity <= 0) {
        throw new Error("Book is not available for borrowing");
      }

      // Check borrower limits
      const borrower = await tx.borrower.findUnique({
        where: { id: borrowerId },
        select: { id: true, name: true, maxBooks: true },
      });

      if (!borrower) {
        throw new Error("Borrower not found");
      }

      // Count current active loans for this borrower
      const currentLoans = await tx.loan.count({
        where: { borrowerId, returnDate: null },
      });

      if (currentLoans >= borrower.maxBooks) {
        throw new Error(
          `Borrower has reached maximum limit of ${borrower.maxBooks} books`
        );
      }

      // Check if borrower already has this book
      const existingLoan = await tx.loan.findFirst({
        where: {
          bookId,
          borrowerId,
          returnDate: null,
        },
      });

      if (existingLoan) {
        throw new Error("Borrower already has this book");
      }

      // Check for overdue books - prevent borrowing if borrower has overdue books
      const overdueLoans = await tx.loan.findFirst({
        where: {
          borrowerId,
          returnDate: null,
          dueDate: { lt: new Date() },
        },
      });

      if (overdueLoans) {
        throw new Error("Cannot borrow new books while having overdue books");
      }

      // Create the loan
      const dueDate = addDays(startOfDay(new Date()), days);
      const loan = await tx.loan.create({
        data: {
          bookId,
          borrowerId,
          dueDate,
          isOverdue: false,
        },
      });

      // Update book availability
      await tx.book.update({
        where: { id: bookId },
        data: { availableQuantity: book.availableQuantity - 1 },
      });

      return loan;
    });
  }

  async returnBook(loanId: number) {
    return await this.prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findUnique({
        where: { id: loanId },
        include: { book: true },
      });

      if (!loan) {
        throw new Error("Loan not found");
      }

      if (loan.returnDate) {
        throw new Error("Book has already been returned");
      }

      // Update loan with return date
      const updatedLoan = await tx.loan.update({
        where: { id: loanId },
        data: {
          returnDate: new Date(),
          isOverdue: false,
        },
      });

      // Update book availability
      await tx.book.update({
        where: { id: loan.bookId },
        data: { availableQuantity: loan.book.availableQuantity + 1 },
      });

      return updatedLoan;
    });
  }

  async listBorrowerLoans(borrowerId: number) {
    const loans = await this.prisma.loan.findMany({
      where: { borrowerId, returnDate: null },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    return loans;
  }

  async listOverdueLoans() {
    const loans = await this.prisma.loan.findMany({
      where: {
        returnDate: null,
        dueDate: { lt: new Date() },
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
          },
        },
        borrower: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    return loans;
  }

  async getBorrowerStatus(borrowerId: number) {
    const borrower = await this.prisma.borrower.findUnique({
      where: { id: borrowerId },
      select: {
        id: true,
        name: true,
        email: true,
        maxBooks: true,
        loans: {
          where: { returnDate: null },
          select: {
            id: true,
            book: { select: { title: true, author: true } },
            borrowDate: true,
            dueDate: true,
            isOverdue: true,
          },
          orderBy: { dueDate: "asc" },
        },
      },
    });

    if (!borrower) {
      throw new Error("Borrower not found");
    }

    const currentLoans = borrower.loans.length;
    const overdueLoans = borrower.loans.filter((loan) => loan.isOverdue);
    const canBorrow =
      currentLoans < borrower.maxBooks && overdueLoans.length === 0;

    return {
      ...borrower,
      currentLoans,
      overdueLoans: overdueLoans.length,
      canBorrow,
      remainingBooks: Math.max(0, borrower.maxBooks - currentLoans),
    };
  }

  async updateOverdueStatus() {
    // Update overdue status for all active loans
    const updatedLoans = await this.prisma.loan.updateMany({
      where: {
        returnDate: null,
        dueDate: { lt: new Date() },
        isOverdue: false,
      },
      data: { isOverdue: true },
    });

    return { updatedLoans: updatedLoans.count };
  }
}
