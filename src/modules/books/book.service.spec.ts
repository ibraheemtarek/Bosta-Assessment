// Unit tests for BookService with mocked Prisma client calls.
import BookService from "./book.service";
import { prisma } from "../../shared/database";

jest.mock("../../shared/database", () => ({
  prisma: {
    book: {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    loan: {
      count: jest.fn(),
    },
  },
}));

describe("BookService", () => {
  const service = new BookService(prisma);

  afterEach(() => jest.clearAllMocks());

  describe("createBook", () => {
    it("should call prisma.book.create with valid data", async () => {
      const bookData = {
        title: "Test Book",
        author: "Test Author",
        isbn: "1234567890",
        totalQuantity: 5,
        availableQuantity: 5,
        shelf: "A1",
      };

      (prisma.book.create as jest.Mock).mockResolvedValue({
        id: 1,
        ...bookData,
      });
      const result = await service.createBook(bookData);

      expect(prisma.book.create).toHaveBeenCalledWith({ data: bookData });
      expect(result).toEqual({ id: 1, ...bookData });
    });

    it("should throw error when availableQuantity exceeds totalQuantity", async () => {
      const bookData = {
        title: "Test Book",
        author: "Test Author",
        isbn: "1234567890",
        totalQuantity: 3,
        availableQuantity: 5, // This should cause an error
        shelf: "A1",
      };

      await expect(service.createBook(bookData)).rejects.toThrow(
        "Available quantity cannot exceed total quantity"
      );
      expect(prisma.book.create).not.toHaveBeenCalled();
    });
  });

  describe("updateBook", () => {
    it("should call prisma.book.update with valid data", async () => {
      const updateData = { title: "Updated Book" };
      (prisma.book.update as jest.Mock).mockResolvedValue({
        id: 1,
        ...updateData,
      });

      const result = await service.updateBook(1, updateData);

      expect(prisma.book.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData,
      });
      expect(result).toEqual({ id: 1, ...updateData });
    });

    it("should validate quantity relationships when updating quantities", async () => {
      const currentBook = {
        id: 1,
        totalQuantity: 5,
        availableQuantity: 3,
      };

      (prisma.book.findUnique as jest.Mock).mockResolvedValue(currentBook);
      (prisma.book.update as jest.Mock).mockResolvedValue({
        ...currentBook,
        totalQuantity: 4,
      });

      // This should work - reducing totalQuantity to 4 when availableQuantity is 3
      await expect(
        service.updateBook(1, { totalQuantity: 4 })
      ).resolves.toBeDefined();

      // This should fail - setting availableQuantity to 6 when totalQuantity is 4
      await expect(
        service.updateBook(1, { availableQuantity: 6 })
      ).rejects.toThrow("Available quantity cannot exceed total quantity");
    });

    it("should prevent negative availableQuantity", async () => {
      const currentBook = {
        id: 1,
        totalQuantity: 5,
        availableQuantity: 3,
      };

      (prisma.book.findUnique as jest.Mock).mockResolvedValue(currentBook);

      await expect(
        service.updateBook(1, { availableQuantity: -1 })
      ).rejects.toThrow("Available quantity cannot be negative");
    });
  });

  describe("deleteBook", () => {
    it("should call prisma.book.delete when no active loans", async () => {
      (prisma.loan.count as jest.Mock).mockResolvedValue(0);
      (prisma.book.delete as jest.Mock).mockResolvedValue({ id: 1 });

      const result = await service.deleteBook(1);

      expect(prisma.loan.count).toHaveBeenCalledWith({
        where: { bookId: 1, returnDate: null },
      });
      expect(prisma.book.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual({ id: 1 });
    });

    it("should throw error when book has active loans", async () => {
      (prisma.loan.count as jest.Mock).mockResolvedValue(2);

      await expect(service.deleteBook(1)).rejects.toThrow(
        "Cannot delete book with 2 active loan(s)"
      );
      expect(prisma.book.delete).not.toHaveBeenCalled();
    });
  });

  describe("getBook", () => {
    it("should call prisma.book.findUnique with includes", async () => {
      const bookData = { id: 1, title: "Test Book" };
      (prisma.book.findUnique as jest.Mock).mockResolvedValue(bookData);

      const result = await service.getBook(1);

      expect(prisma.book.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          loans: {
            where: { returnDate: null },
            include: { borrower: true },
          },
        },
      });
      expect(result).toEqual(bookData);
    });

    it("should throw error when book not found", async () => {
      (prisma.book.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getBook(1)).rejects.toThrow("Book not found");
    });
  });

  describe("listBooks", () => {
    it("should return paginated result with loan counts", async () => {
      (prisma.book.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.book.count as jest.Mock).mockResolvedValue(0);

      const result = await service.listBooks(1, 10);

      expect(prisma.book.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
      });
      expect(prisma.book.count).toHaveBeenCalled();
      expect(result).toEqual({
        books: [],
        meta: { total: 0, page: 1, lastPage: 0 },
      });
    });

    it("should handle pagination correctly", async () => {
      (prisma.book.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.book.count as jest.Mock).mockResolvedValue(25);

      const result = await service.listBooks(3, 10);

      expect(prisma.book.findMany).toHaveBeenCalledWith({
        skip: 20, // (3-1) * 10
        take: 10,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
      });
      expect(result.meta.lastPage).toBe(3); // Math.ceil(25 / 10)
    });
  });

  describe("searchBooks", () => {
    it("should return filtered paginated result", async () => {
      (prisma.book.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.book.count as jest.Mock).mockResolvedValue(0);

      const result = await service.searchBooks("test", 1, 10);

      expect(prisma.book.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { title: { contains: "test", mode: "insensitive" } },
            { author: { contains: "test", mode: "insensitive" } },
            { isbn: { contains: "test", mode: "insensitive" } },
          ],
        },
        skip: 0,
        take: 10,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
      });
      expect(result.meta.total).toBe(0);
    });
  });

  describe("getAvailableBooks", () => {
    it("should return only available books with pagination", async () => {
      (prisma.book.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.book.count as jest.Mock).mockResolvedValue(0);

      const result = await service.getAvailableBooks(1, 10);

      expect(prisma.book.findMany).toHaveBeenCalledWith({
        where: { availableQuantity: { gt: 0 } },
        skip: 0,
        take: 10,
        orderBy: { title: "asc" },
      });
      expect(prisma.book.count).toHaveBeenCalledWith({
        where: { availableQuantity: { gt: 0 } },
      });
      expect(result).toEqual({
        books: [],
        meta: { total: 0, page: 1, lastPage: 0 },
      });
    });

    it("should use default pagination values", async () => {
      (prisma.book.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.book.count as jest.Mock).mockResolvedValue(0);

      const result = await service.getAvailableBooks();

      expect(prisma.book.findMany).toHaveBeenCalledWith({
        where: { availableQuantity: { gt: 0 } },
        skip: 0,
        take: 10,
        orderBy: { title: "asc" },
      });
      expect(result).toEqual({
        books: [],
        meta: { total: 0, page: 1, lastPage: 0 },
      });
    });
  });

  describe("getBookAvailability", () => {
    it("should return book availability with loan details", async () => {
      const availabilityData = {
        id: 1,
        title: "Test Book",
        totalQuantity: 5,
        availableQuantity: 3,
        loans: [],
      };

      (prisma.book.findUnique as jest.Mock).mockResolvedValue(availabilityData);

      const result = await service.getBookAvailability(1);

      expect(prisma.book.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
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
      expect(result).toEqual(availabilityData);
    });

    it("should throw error when book not found", async () => {
      (prisma.book.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getBookAvailability(1)).rejects.toThrow(
        "Book not found"
      );
    });
  });
});
