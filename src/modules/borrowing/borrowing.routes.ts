// Routes for borrowing/returning books and managing loans.
import { Router } from "express";
import BorrowingController from "./borrowing.controller";
import BorrowingService from "./borrowing.service";
import { borrowingService } from "../../shared/container";

const router = Router();
const service = borrowingService as BorrowingService;
const controller = new BorrowingController(service);

router.post("/borrow", controller.borrowBook.bind(controller));
router.post("/return", controller.returnBook.bind(controller));
router.get("/borrower/:id", controller.listBorrowerLoans.bind(controller));
router.get(
  "/borrower/:id/status",
  controller.getBorrowerStatus.bind(controller)
);
router.get("/overdue", controller.listOverdueLoans.bind(controller));
router.post("/overdue/update", controller.updateOverdueStatus.bind(controller));

export default router;
