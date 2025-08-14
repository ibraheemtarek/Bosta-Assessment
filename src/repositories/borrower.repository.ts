import { Borrower, Prisma } from "@prisma/client";
import { borrower as borrowerDb } from "../shared/database";

export class BorrowerRepository {
  constructor(private borrower = borrowerDb) {}

  findById(id: number) {
    return this.borrower.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.borrower.findUnique({ where: { email } });
  }

  create(data: Omit<Borrower, "id" | "registeredAt" | "loans">) {
    return this.borrower.create({ data });
  }

  update(id: number, data: Partial<Omit<Borrower, "id" | "registeredAt">>) {
    return this.borrower.update({ where: { id }, data });
  }

  delete(id: number) {
    return this.borrower.delete({ where: { id } });
  }

  countActiveLoans(borrowerId: number) {
    return this.borrower.count({
      where: { loans: { some: { borrowerId, returnDate: null } } },
    });
  }

  listWithCounts(skip: number, take: number) {
    return this.borrower.findMany({
      skip,
      take,
      include: {
        _count: {
          select: { loans: { where: { returnDate: null } } },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  count(where?: Prisma.BorrowerWhereInput) {
    return this.borrower.count({ where });
  }

  search(query: string, skip: number, take: number) {
    const where: Prisma.BorrowerWhereInput = {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ],
    };
    return this.borrower.findMany({
      where,
      skip,
      take,
      include: {
        _count: { select: { loans: { where: { returnDate: null } } } },
      },
      orderBy: { name: "asc" },
    });
  }

  countSearch(query: string) {
    const where: Prisma.BorrowerWhereInput = {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ],
    };
    return this.borrower.count({ where });
  }

  findDetailedById(id: number) {
    return this.borrower.findUnique({
      where: { id },
      include: {
        loans: {
          where: { returnDate: null },
          include: {
            book: { select: { title: true, author: true, isbn: true } },
          },
          orderBy: { dueDate: "asc" },
        },
      },
    });
  }

  getStats(id: number) {
    return this.borrower.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        maxBooks: true,
        registeredAt: true,
        loans: {
          select: {
            borrowDate: true,
            returnDate: true,
            dueDate: true,
            isOverdue: true,
          },
        },
      },
    });
  }

  findManyWithLoansBasic() {
    return this.borrower.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        loans: {
          select: {
            id: true,
            returnDate: true,
            isOverdue: true,
          },
        },
      },
    });
  }

  findOverdueBorrowersBasic() {
    return this.borrower.findMany({
      where: {
        loans: {
          some: { isOverdue: true },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        loans: {
          where: { isOverdue: true },
          select: { id: true },
        },
      },
    });
  }
}
