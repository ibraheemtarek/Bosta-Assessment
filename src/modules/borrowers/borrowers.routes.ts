// Routes for borrower registration, CRUD, and listing.
import Router from "express";
import BorrowerController from "./borrowers.controller";
import BorrowerService from "./borrowers.service";
import { validateSchema } from "../../shared/middlewares/validation";
import {
  createBorrowerSchema,
  updateBorrowerSchema,
} from "../../shared/validators/borrowers.validator";
import { borrowerService } from "../../shared/container";

const router = Router();
const service = borrowerService as BorrowerService;
const controller = new BorrowerController(service);

router.post(
  "/",
  validateSchema(createBorrowerSchema),
  controller.registerBorrower.bind(controller)
);
router.get("/", controller.listBorrowers.bind(controller));
router.get("/search", controller.searchBorrowers.bind(controller));
router.get("/:id", controller.getBorrower.bind(controller));
router.get("/:id/stats", controller.getBorrowerStats.bind(controller));
router.put(
  "/:id",
  validateSchema(updateBorrowerSchema),
  controller.updateBorrower.bind(controller)
);
router.delete("/:id", controller.deleteBorrower.bind(controller));

export default router;
