// Business logic for books (CRUD and search) using Prisma.
import { PrismaClient } from "@prisma/client";
import { Book as BookModel } from "@prisma/client";

export default class BookService {
  constructor(private prisma: PrismaClient) {}

  async createBook(
    data: Omit<BookModel, "id" | "createdAt" | "updatedAt" | "loans">
  ) {
    // Ensure availableQuantity doesn't exceed totalQuantity
    if (data.availableQuantity > data.totalQuantity) {
      throw new Error("Available quantity cannot exceed total quantity");
    }

    const book = await this.prisma.book.create({ data });
    return book;
  }

  async updateBook(id: number, data: Partial<BookModel>) {
    // If updating quantities, validate the relationship
    if (
      data.totalQuantity !== undefined ||
      data.availableQuantity !== undefined
    ) {
      const currentBook = await this.prisma.book.findUnique({ where: { id } });
      if (!currentBook) {
        throw new Error("Book not found");
      }

      const newTotalQuantity = data.totalQuantity ?? currentBook.totalQuantity;
      const newAvailableQuantity =
        data.availableQuantity ?? currentBook.availableQuantity;

      if (newAvailableQuantity > newTotalQuantity) {
        throw new Error("Available quantity cannot exceed total quantity");
      }

      // Ensure available quantity doesn't go below 0
      if (newAvailableQuantity < 0) {
        throw new Error("Available quantity cannot be negative");
      }
    }

    const book = await this.prisma.book.update({ where: { id }, data });
    return book;
  }

  async deleteBook(id: number) {
    // Check if book has active loans
    const activeLoans = await this.prisma.loan.count({
      where: { bookId: id, returnDate: null },
    });

    if (activeLoans > 0) {
      throw new Error(`Cannot delete book with ${activeLoans} active loan(s)`);
    }

    const book = await this.prisma.book.delete({ where: { id } });
    return book;
  }

  async getBook(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        loans: {
          where: { returnDate: null },
          include: { borrower: true },
        },
      },
    });

    if (!book) {
      throw new Error("Book not found");
    }

    return book;
  }

  async listBooks(page: number, limit: number) {
    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
      }),
      this.prisma.book.count(),
    ]);

    return {
      books,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async searchBooks(query: string, page: number, limit: number) {
    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { author: { contains: query, mode: "insensitive" } },
            { isbn: { contains: query, mode: "insensitive" } },
          ],
        },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
      }),
      this.prisma.book.count({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { author: { contains: query, mode: "insensitive" } },
            { isbn: { contains: query, mode: "insensitive" } },
          ],
        },
      }),
    ]);

    return {
      books,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async getAvailableBooks(page: number = 1, limit: number = 10) {
    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where: { availableQuantity: { gt: 0 } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { title: "asc" },
      }),
      this.prisma.book.count({ where: { availableQuantity: { gt: 0 } } }),
    ]);

    return {
      books,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async getBookAvailability(id: number) {
    const book = await this.prisma.book.findUnique({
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

    if (!book) {
      throw new Error("Book not found");
    }

    return book;
  }
}
