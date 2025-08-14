import { Prisma } from "@prisma/client";
import { loan as loanDb } from "../shared/database";

export class LoanRepository {
  constructor(private loan = loanDb) {}

  findActiveByBorrowerAndBook(borrowerId: number, bookId: number) {
    return this.loan.findFirst({
      where: { borrowerId, bookId, returnDate: null },
    });
  }

  hasAnyOverdueActiveLoan(borrowerId: number) {
    return this.loan.findFirst({
      where: { borrowerId, returnDate: null, dueDate: { lt: new Date() } },
    });
  }

  countActiveByBorrower(borrowerId: number) {
    return this.loan.count({ where: { borrowerId, returnDate: null } });
  }

  count(where?: Prisma.LoanWhereInput) {
    return this.loan.count({ where });
  }

  countActiveByBook(bookId: number) {
    return this.loan.count({ where: { bookId, returnDate: null } });
  }

  create(data: Prisma.LoanUncheckedCreateInput) {
    return this.loan.create({ data });
  }

  update(id: number, data: Prisma.LoanUpdateInput) {
    return this.loan.update({ where: { id }, data });
  }

  findByIdIncludeBook(id: number) {
    return this.loan.findUnique({ where: { id }, include: { book: true } });
  }

  listActiveByBorrower(borrowerId: number) {
    return this.loan.findMany({
      where: { borrowerId, returnDate: null },
      include: {
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
      orderBy: { dueDate: "asc" },
    });
  }

  listOverdue() {
    return this.loan.findMany({
      where: { returnDate: null, dueDate: { lt: new Date() } },
      include: {
        book: { select: { id: true, title: true, author: true } },
        borrower: { select: { id: true, name: true, email: true } },
      },
      orderBy: { dueDate: "asc" },
    });
  }

  listWithBookAndBorrower(
    where: Prisma.LoanWhereInput,
    orderByBorrowDateDesc = true
  ) {
    return this.loan.findMany({
      where,
      include: {
        book: { select: { title: true, author: true } },
        borrower: { select: { name: true, email: true } },
      },
      orderBy: { borrowDate: orderByBorrowDateDesc ? "desc" : "asc" },
    });
  }

  findReturnedDurations() {
    return this.loan.findMany({
      where: { returnDate: { not: null } },
      select: { borrowDate: true, returnDate: true },
    });
  }

  markAllOverdue() {
    return this.loan.updateMany({
      where: {
        returnDate: null,
        dueDate: { lt: new Date() },
        isOverdue: false,
      },
      data: { isOverdue: true },
    });
  }
}
