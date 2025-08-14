// Unit tests for BookController endpoints using mocked service.
import BookController from "./book.controller";
import BookService from "./book.service";
import { Request, Response } from "express";
import { BookRepository, LoanRepository } from "../../repositories";

jest.mock("./book.service");

describe("BookController", () => {
  let controller: InstanceType<typeof BookController>;
  let mockService: jest.Mocked<InstanceType<typeof BookService>>;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    mockService = new BookService(
      new BookRepository(),
      new LoanRepository()
    ) as jest.Mocked<InstanceType<typeof BookService>>;
    controller = new BookController(mockService);
    (controller as any).service = mockService;

    req = { body: {}, params: {}, query: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("createBook", () => {
    it("should return 201 and created book", async () => {
      const book = {
        id: 1,
        title: "Test Book",
        author: "Test Author",
        isbn: "1234567890",
        totalQuantity: 5,
        availableQuantity: 5,
        shelf: "A1",
      } as any;
      mockService.createBook.mockResolvedValue(book);
      req.body = {
        title: "Test Book",
        author: "Test Author",
        isbn: "1234567890",
        totalQuantity: 5,
        availableQuantity: 5,
        shelf: "A1",
      };

      await controller.createBook(req as Request, res as Response);

      expect(mockService.createBook).toHaveBeenCalledWith(req.body);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(book);
    });

    it("should handle errors", async () => {
      mockService.createBook.mockRejectedValue(new Error("DB error"));

      await controller.createBook(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "DB error" });
    });
  });

  describe("listBooks", () => {
    it("should return 200 and list of books", async () => {
      const result = { books: [], meta: { total: 0, page: 1, lastPage: 1 } };
      mockService.listBooks.mockResolvedValue(result);
      req.query = { page: "2", limit: "5" };

      await controller.listBooks(req as Request, res as Response);

      expect(mockService.listBooks).toHaveBeenCalledWith(2, 5);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(result);
    });

    it("should handle errors", async () => {
      mockService.listBooks.mockRejectedValue(new Error("DB error"));

      await controller.listBooks(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "DB error" });
    });
  });

  describe("getBook", () => {
    it("should return 200 and the book", async () => {
      const book = {
        id: 1,
        title: "Test Book",
        author: "Test Author",
        isbn: "1234567890",
        totalQuantity: 5,
        availableQuantity: 3,
        shelf: "A1",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any;
      mockService.getBook.mockResolvedValue(book);
      req.params = { id: "1" };

      await controller.getBook(req as Request, res as Response);

      expect(mockService.getBook).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(book);
    });

    it("should handle errors", async () => {
      mockService.getBook.mockRejectedValue(new Error("Not found"));
      req.params = { id: "1" };

      await controller.getBook(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "Not found" });
    });
  });

  describe("updateBook", () => {
    it("should return 200 and updated book", async () => {
      const book = {
        id: 1,
        title: "Updated Book",
        author: "Updated Author",
        isbn: "1234567890",
        totalQuantity: 5,
        availableQuantity: 3,
        shelf: "A1",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any;
      mockService.updateBook.mockResolvedValue(book);
      req.params = { id: "1" };
      req.body = { title: "Updated Book" };

      await controller.updateBook(req as Request, res as Response);

      expect(mockService.updateBook).toHaveBeenCalledWith(1, {
        title: "Updated Book",
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(book);
    });

    it("should handle errors", async () => {
      mockService.updateBook.mockRejectedValue(new Error("Update failed"));
      req.params = { id: "1" };
      req.body = { title: "Updated Book" };

      await controller.updateBook(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "Update failed" });
    });
  });

  describe("deleteBook", () => {
    it("should return 200 after deleting book", async () => {
      const book = {
        id: 1,
        title: "Test Book",
        author: "Test Author",
        isbn: "1234567890",
        totalQuantity: 5,
        availableQuantity: 5,
        shelf: "A1",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any;
      mockService.deleteBook.mockResolvedValue(book);
      req.params = { id: "1" };

      await controller.deleteBook(req as Request, res as Response);

      expect(mockService.deleteBook).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(book);
    });

    it("should handle errors", async () => {
      mockService.deleteBook.mockRejectedValue(
        new Error("Cannot delete book with active loans")
      );
      req.params = { id: "1" };

      await controller.deleteBook(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Cannot delete book with active loans",
      });
    });
  });

  describe("searchBooks", () => {
    it("should return 400 if query param missing", async () => {
      req.query = {};

      await controller.searchBooks(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Query parameter is required",
      });
    });

    it("should return 200 and search results", async () => {
      const result = { books: [], meta: { total: 0, page: 1, lastPage: 1 } };
      mockService.searchBooks.mockResolvedValue(result);
      req.query = { query: "test", page: "1", limit: "10" };

      await controller.searchBooks(req as Request, res as Response);

      expect(mockService.searchBooks).toHaveBeenCalledWith("test", 1, 10);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(result);
    });

    it("should handle errors", async () => {
      mockService.searchBooks.mockRejectedValue(new Error("Search failed"));
      req.query = { query: "test", page: "1", limit: "10" };

      await controller.searchBooks(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "Search failed" });
    });
  });

  describe("getAvailableBooks", () => {
    it("should return 200 and available books", async () => {
      const result = { books: [], meta: { total: 0, page: 1, lastPage: 1 } };
      mockService.getAvailableBooks.mockResolvedValue(result);
      req.query = { page: "1", limit: "10" };

      await controller.getAvailableBooks(req as Request, res as Response);

      expect(mockService.getAvailableBooks).toHaveBeenCalledWith(1, 10);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(result);
    });

    it("should use default pagination values", async () => {
      const result = { books: [], meta: { total: 0, page: 1, lastPage: 1 } };
      mockService.getAvailableBooks.mockResolvedValue(result);
      req.query = {};

      await controller.getAvailableBooks(req as Request, res as Response);

      expect(mockService.getAvailableBooks).toHaveBeenCalledWith(1, 10);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(result);
    });

    it("should handle errors", async () => {
      mockService.getAvailableBooks.mockRejectedValue(
        new Error("Failed to get available books")
      );
      req.query = { page: "1", limit: "10" };

      await controller.getAvailableBooks(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Failed to get available books",
      });
    });
  });

  describe("getBookAvailability", () => {
    it("should return 200 and book availability", async () => {
      const bookAvailability = {
        id: 1,
        title: "Test Book",
        author: "Author",
        isbn: "123",
        totalQuantity: 5,
        availableQuantity: 3,
        shelf: "A1",
        createdAt: new Date(),
        updatedAt: new Date(),
        loans: [],
      } as any;
      mockService.getBookAvailability.mockResolvedValue(bookAvailability);
      req.params = { id: "1" };

      await controller.getBookAvailability(req as Request, res as Response);

      expect(mockService.getBookAvailability).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(bookAvailability);
    });

    it("should handle errors", async () => {
      mockService.getBookAvailability.mockRejectedValue(
        new Error("Book not found")
      );
      req.params = { id: "1" };

      await controller.getBookAvailability(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: "Book not found" });
    });
  });
});
