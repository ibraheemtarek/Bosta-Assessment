// Express handlers for borrowing/returning books and listing loans.
import BorrowingService from "./borrowing.service";
import { Request, Response } from "express";
import { mapErrorToHttp } from "../../shared/utils/error.status";

export default class BorrowingController {
  constructor(private service: BorrowingService) {}

  async borrowBook(req: Request, res: Response) {
    try {
      const { bookId, borrowerId, days } = req.body;
      const loan = await this.service.borrowBook(bookId, borrowerId, days);
      res.status(201).json(loan);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async returnBook(req: Request, res: Response) {
    try {
      const { loanId } = req.body;
      const loan = await this.service.returnBook(loanId);
      res.status(200).json(loan);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async listBorrowerLoans(req: Request, res: Response) {
    try {
      const borrowerId = req.params.id;
      const loans = await this.service.listBorrowerLoans(+borrowerId);
      res.status(200).json(loans);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async listOverdueLoans(req: Request, res: Response) {
    try {
      const loans = await this.service.listOverdueLoans();
      res.status(200).json(loans);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async getBorrowerStatus(req: Request, res: Response) {
    try {
      const borrowerId = req.params.id;
      const status = await this.service.getBorrowerStatus(+borrowerId);
      res.status(200).json(status);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async updateOverdueStatus(req: Request, res: Response) {
    try {
      const result = await this.service.updateOverdueStatus();
      res.status(200).json(result);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }
}
