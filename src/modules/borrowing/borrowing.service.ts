// Business logic for borrowing/returning books and listing loans using repositories.
import { addDays, isAfter, startOfDay } from "date-fns";
import {
  BookRepository,
  BorrowerRepository,
  LoanRepository,
} from "../../repositories";
import { prisma } from "../../shared/database";

export default class BorrowingService {
  constructor(
    private books: BookRepository = new BookRepository(),
    private borrowers: BorrowerRepository = new BorrowerRepository(),
    private loans: LoanRepository = new LoanRepository()
  ) {}

  async borrowBook(bookId: number, borrowerId: number, days: number = 14) {
    // Use transaction to ensure data consistency
    return await prisma.$transaction(async (tx) => {
      // Bind repos to transaction delegates
      const books = new BookRepository((tx as any).book);
      const borrowers = new BorrowerRepository((tx as any).borrower);
      const loans = new LoanRepository((tx as any).loan);

      // Check if book exists and is available
      const book = await books.findById(bookId);

      if (!book) {
        throw new Error("Book not found");
      }

      if (book.availableQuantity <= 0) {
        throw new Error("Book is not available for borrowing");
      }

      // Check borrower limits
      const borrower = await borrowers.findById(borrowerId);

      if (!borrower) {
        throw new Error("Borrower not found");
      }

      // Count current active loans for this borrower
      const currentLoans = await loans.countActiveByBorrower(borrowerId);

      if (currentLoans >= borrower.maxBooks) {
        throw new Error(
          `Borrower has reached maximum limit of ${borrower.maxBooks} books`
        );
      }

      // Check if borrower already has this book
      const existingLoan = await loans.findActiveByBorrowerAndBook(
        borrowerId,
        bookId
      );

      if (existingLoan) {
        throw new Error("Borrower already has this book");
      }

      // Check for overdue books - prevent borrowing if borrower has overdue books
      const overdueLoans = await loans.hasAnyOverdueActiveLoan(borrowerId);

      if (overdueLoans) {
        throw new Error("Cannot borrow new books while having overdue books");
      }

      // Create the loan
      const dueDate = addDays(startOfDay(new Date()), days);
      const loan = await loans.create({
        bookId,
        borrowerId,
        dueDate,
        isOverdue: false,
      });

      // Update book availability
      await books.update(bookId, {
        availableQuantity: (book.availableQuantity as number) - 1,
      });

      return loan;
    });
  }

  async returnBook(loanId: number) {
    return await prisma.$transaction(async (tx) => {
      const loans = new LoanRepository((tx as any).loan);
      const books = new BookRepository((tx as any).book);
      const loan = await loans.findByIdIncludeBook(loanId);

      if (!loan) {
        throw new Error("Loan not found");
      }

      if (loan.returnDate) {
        throw new Error("Book has already been returned");
      }

      // Update loan with return date
      const updatedLoan = await loans.update(loanId, {
        returnDate: new Date(),
        isOverdue: false,
      });

      // Update book availability
      await books.update(loan.bookId, {
        availableQuantity: loan.book.availableQuantity + 1,
      });

      return updatedLoan;
    });
  }

  async listBorrowerLoans(borrowerId: number) {
    return this.loans.listActiveByBorrower(borrowerId);
  }

  async listOverdueLoans() {
    return this.loans.listOverdue();
  }

  async getBorrowerStatus(borrowerId: number) {
    const borrower = await this.borrowers.findDetailedById(borrowerId);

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
    const result = await this.loans.markAllOverdue();
    return { updatedLoans: result.count };
  }
}
