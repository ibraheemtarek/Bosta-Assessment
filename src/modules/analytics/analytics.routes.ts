// Analytics routes for library management system
import { Router } from "express";
import AnalyticsController from "./analytics.controller";
import AnalyticsService from "./analytics.service";
import { prisma } from "../../shared/database";

const router = Router();

// Initialize analytics service and controller
const analyticsService = new AnalyticsService(prisma);
const analyticsController = new AnalyticsController(analyticsService);

// Analytics endpoints
router.get(
  "/overview",
  analyticsController.getLibraryOverview.bind(analyticsController)
);
router.get(
  "/books/performance",
  analyticsController.getBookPerformance.bind(analyticsController)
);
router.get(
  "/borrowers/insights",
  analyticsController.getBorrowerInsights.bind(analyticsController)
);
router.get(
  "/loans/trends",
  analyticsController.getLoanTrends.bind(analyticsController)
);
router.get("/", analyticsController.getAllAnalytics.bind(analyticsController));

// Export endpoints (bonus points 2 & 3) - File downloads
router.get(
  "/export/overdue",
  analyticsController.exportOverdueLoans.bind(analyticsController)
);
router.get(
  "/export/borrowing",
  analyticsController.exportBorrowingProcesses.bind(analyticsController)
);

// Preview endpoints (JSON format for testing)
router.get(
  "/preview/overdue",
  analyticsController.previewOverdueLoans.bind(analyticsController)
);
router.get(
  "/preview/borrowing",
  analyticsController.previewBorrowingProcesses.bind(analyticsController)
);

export default router;
