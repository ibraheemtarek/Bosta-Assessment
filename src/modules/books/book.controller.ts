// Express handlers for CRUD and search operations on books.
import BookService from "./book.service";
import { Request, Response } from "express";
import { mapErrorToHttp } from "../../shared/utils/error.status";

export default class BookController {
  constructor(private service: BookService) {}

  async createBook(req: Request, res: Response) {
    try {
      const book = await this.service.createBook(req.body);
      res.status(201).json(book);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async listBooks(req: Request, res: Response) {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 10);
      const books = await this.service.listBooks(page, limit);
      res.status(200).json(books);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async getBook(req: Request, res: Response) {
    try {
      const book = await this.service.getBook(+req.params.id);
      res.status(200).json(book);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async updateBook(req: Request, res: Response) {
    try {
      const book = await this.service.updateBook(+req.params.id, req.body);
      res.status(200).json(book);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async deleteBook(req: Request, res: Response) {
    try {
      const book = await this.service.deleteBook(+req.params.id);
      res.status(200).json(book);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async searchBooks(req: Request, res: Response) {
    try {
      const q = (req.query.query as string)?.trim();
      if (!q) {
        return res.status(400).json({ error: "Query parameter is required" });
      }

      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 10);
      const books = await this.service.searchBooks(q, page, limit);
      res.status(200).json(books);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async getAvailableBooks(req: Request, res: Response) {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 10);
      const books = await this.service.getAvailableBooks(page, limit);
      res.status(200).json(books);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async getBookAvailability(req: Request, res: Response) {
    try {
      const book = await this.service.getBookAvailability(+req.params.id);
      res.status(200).json(book);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }
}
