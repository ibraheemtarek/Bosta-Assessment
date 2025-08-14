// Routes for book CRUD and search endpoints.
import { Router } from "express";
import BookController from "./book.controller";
import BookService from "./book.service";
import { validateSchema } from "../../shared/middlewares/validation";
import {
  createBookSchema,
  updateBookSchema,
} from "../../shared/validators/book.validator";
import { bookService } from "../../shared/container";

const router = Router();
const service = bookService as BookService;
const controller = new BookController(service);

router.post(
  "/",
  validateSchema(createBookSchema),
  controller.createBook.bind(controller)
);
router.get("/", controller.listBooks.bind(controller));
router.get("/available", controller.getAvailableBooks.bind(controller));
router.get("/search", controller.searchBooks.bind(controller));
router.get("/:id", controller.getBook.bind(controller));
router.get(
  "/:id/availability",
  controller.getBookAvailability.bind(controller)
);
router.put(
  "/:id",
  validateSchema(updateBookSchema),
  controller.updateBook.bind(controller)
);
router.delete("/:id", controller.deleteBook.bind(controller));

export default router;
