// Express handlers for borrower registration, CRUD, and listing.
import { Request, Response } from "express";
import BorrowerService from "./borrowers.service";
import { mapErrorToHttp } from "../../shared/utils/error.status";

export default class BorrowerController {
  constructor(private service: BorrowerService) {}

  async registerBorrower(req: Request, res: Response) {
    try {
      const borrower = await this.service.createBorrower(req.body);
      res.status(201).json(borrower);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async updateBorrower(req: Request, res: Response) {
    try {
      const borrower = await this.service.updateBorrower(
        +req.params.id,
        req.body
      );
      res.status(200).json(borrower);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async deleteBorrower(req: Request, res: Response) {
    try {
      const borrower = await this.service.deleteBorrower(+req.params.id);
      res.status(200).json(borrower);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async getBorrower(req: Request, res: Response) {
    try {
      const borrower = await this.service.getBorrower(+req.params.id);
      res.status(200).json(borrower);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async listBorrowers(req: Request, res: Response) {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 10);
      const borrowers = await this.service.listBorrowers(page, limit);
      res.status(200).json(borrowers);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async searchBorrowers(req: Request, res: Response) {
    try {
      const q = (req.query.query as string)?.trim();
      if (!q) {
        return res.status(400).json({ error: "Query parameter is required" });
      }

      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 10);
      const borrowers = await this.service.searchBorrowers(q, page, limit);
      res.status(200).json(borrowers);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }

  async getBorrowerStats(req: Request, res: Response) {
    try {
      const borrowerId = req.params.id;
      const stats = await this.service.getBorrowerStats(+borrowerId);
      res.status(200).json(stats);
    } catch (error: any) {
      const { status, message, details } = mapErrorToHttp(error);
      res.status(status).json({ error: message, details });
    }
  }
}
