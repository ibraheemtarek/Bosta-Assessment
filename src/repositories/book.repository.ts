import { Book, Prisma } from "@prisma/client";
import { book as bookDb } from "../shared/database";

export class BookRepository {
  constructor(private book = bookDb) {}

  create(data: Omit<Book, "id" | "createdAt" | "updatedAt" | "loans">) {
    return this.book.create({ data });
  }

  update(id: number, data: Partial<Book>) {
    return this.book.update({ where: { id }, data });
  }

  delete(id: number) {
    return this.book.delete({ where: { id } });
  }

  findById(id: number) {
    return this.book.findUnique({ where: { id } });
  }

  findDetailedById(id: number) {
    return this.book.findUnique({
      where: { id },
      include: {
        loans: {
          where: { returnDate: null },
          include: { borrower: true },
        },
      },
    });
  }

  listWithCounts(skip: number, take: number) {
    return this.book.findMany({
      skip,
      take,
      include: {
        _count: {
          select: { loans: { where: { returnDate: null } } },
        },
      },
    });
  }

  count(where?: Prisma.BookWhereInput) {
    return this.book.count({ where });
  }

  search(query: string, skip: number, take: number) {
    const where: Prisma.BookWhereInput = {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { author: { contains: query, mode: "insensitive" } },
        { isbn: { contains: query, mode: "insensitive" } },
      ],
    };
    return this.book.findMany({
      where,
      skip,
      take,
      include: {
        _count: { select: { loans: { where: { returnDate: null } } } },
      },
    });
  }

  countSearch(query: string) {
    const where: Prisma.BookWhereInput = {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { author: { contains: query, mode: "insensitive" } },
        { isbn: { contains: query, mode: "insensitive" } },
      ],
    };
    return this.book.count({ where });
  }

  listAvailable(skip: number, take: number) {
    return this.book.findMany({
      where: { availableQuantity: { gt: 0 } },
      skip,
      take,
      orderBy: { title: "asc" },
    });
  }

  countAvailable() {
    return this.book.count({ where: { availableQuantity: { gt: 0 } } });
  }

  findWithLoanCountsOrderedDesc() {
    return this.book.findMany({
      select: {
        id: true,
        title: true,
        author: true,
        _count: { select: { loans: true } },
      },
      orderBy: { loans: { _count: "desc" } },
    });
  }

  findAvailabilityById(id: number) {
    return this.book.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        totalQuantity: true,
        availableQuantity: true,
        loans: {
          where: { returnDate: null },
          select: {
            id: true,
            borrower: { select: { name: true, email: true } },
            borrowDate: true,
            dueDate: true,
          },
        },
      },
    });
  }
}
