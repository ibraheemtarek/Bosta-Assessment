// Business logic for books (CRUD and search) using Prisma.
import { Book as BookModel } from "@prisma/client";
import { BookRepository, LoanRepository } from "../../repositories";

export default class BookService {
  constructor(
    private bookRepo: BookRepository,
    private loanRepo: LoanRepository
  ) {}

  async createBook(
    data: Omit<BookModel, "id" | "createdAt" | "updatedAt" | "loans">
  ) {
    // Ensure availableQuantity doesn't exceed totalQuantity
    if (data.availableQuantity > data.totalQuantity) {
      throw new Error("Available quantity cannot exceed total quantity");
    }

    const book = await this.bookRepo.create(data);
    return book;
  }

  async updateBook(id: number, data: Partial<BookModel>) {
    // If updating quantities, validate the relationship
    if (
      data.totalQuantity !== undefined ||
      data.availableQuantity !== undefined
    ) {
      const currentBook = await this.bookRepo.findById(id);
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

    const book = await this.bookRepo.update(id, data);
    return book;
  }

  async deleteBook(id: number) {
    // Check if book has active loans
    // still use prisma directly or introduce LoanRepository (we have it)
    const activeLoans = await this.loanRepo.count({
      bookId: id,
      returnDate: null,
    });

    if (activeLoans > 0) {
      throw new Error(`Cannot delete book with ${activeLoans} active loan(s)`);
    }

    const book = await this.bookRepo.delete(id);
    return book;
  }

  async getBook(id: number) {
    const book = await this.bookRepo.findDetailedById(id);

    if (!book) {
      throw new Error("Book not found");
    }

    return book;
  }

  async listBooks(page: number, limit: number) {
    const [books, total] = await Promise.all([
      this.bookRepo.listWithCounts((page - 1) * limit, limit),
      this.bookRepo.count(),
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
      this.bookRepo.search(query, (page - 1) * limit, limit),
      this.bookRepo.countSearch(query),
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
      this.bookRepo.listAvailable((page - 1) * limit, limit),
      this.bookRepo.countAvailable(),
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
    const book = await this.bookRepo.findDetailedById(id);

    if (!book) {
      throw new Error("Book not found");
    }

    return book;
  }
}
