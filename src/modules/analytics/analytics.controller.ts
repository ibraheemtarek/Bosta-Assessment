// Analytics controller for library management system
import { Request, Response } from "express";
import AnalyticsService from "./analytics.service";

export default class AnalyticsController {
  constructor(private service: AnalyticsService) {}

  // Get library overview statistics
  async getLibraryOverview(req: Request, res: Response) {
    try {
      const overview = await this.service.getLibraryOverview();
      res.status(200).json(overview);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to get library overview",
      });
    }
  }

  // Get book performance analytics
  async getBookPerformance(req: Request, res: Response) {
    try {
      const performance = await this.service.getBookPerformance();
      res.status(200).json(performance);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to get book performance",
      });
    }
  }

  // Get borrower insights
  async getBorrowerInsights(req: Request, res: Response) {
    try {
      const insights = await this.service.getBorrowerInsights();
      res.status(200).json(insights);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to get borrower insights",
      });
    }
  }

  // Get loan trends
  async getLoanTrends(req: Request, res: Response) {
    try {
      const trends = await this.service.getLoanTrends();
      res.status(200).json(trends);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error ? error.message : "Failed to get loan trends",
      });
    }
  }

  // Get all analytics in one request
  async getAllAnalytics(req: Request, res: Response) {
    try {
      const [overview, performance, insights, trends] = await Promise.all([
        this.service.getLibraryOverview(),
        this.service.getBookPerformance(),
        this.service.getBorrowerInsights(),
        this.service.getLoanTrends(),
      ]);

      res.status(200).json({
        overview,
        performance,
        insights,
        trends,
      });
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error ? error.message : "Failed to get analytics",
      });
    }
  }

  // Export overdue loans (bonus point 2) - File download
  async exportOverdueLoans(req: Request, res: Response) {
    try {
      const { period, format = "csv" } = req.query;

      // Validate format
      if (format !== "csv" && format !== "xlsx") {
        return res.status(400).json({
          error: "Invalid format. Supported formats: csv, xlsx",
        });
      }

      let timeRange;
      if (period === "last-month") {
        timeRange = this.service.getLastMonthRange();
      }

      const exportResult = await this.service.exportOverdueLoans(
        format as "csv" | "xlsx",
        timeRange
      );

      // Set headers for file download
      res.setHeader("Content-Type", exportResult.contentType);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${exportResult.filename}"`
      );
      res.setHeader("Content-Length", exportResult.buffer.length);

      // Send the file buffer
      res.status(200).send(exportResult.buffer);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to export overdue loans",
      });
    }
  }

  // Export borrowing processes (bonus point 3) - File download
  async exportBorrowingProcesses(req: Request, res: Response) {
    try {
      const { period, format = "csv" } = req.query;

      // Validate format
      if (format !== "csv" && format !== "xlsx") {
        return res.status(400).json({
          error: "Invalid format. Supported formats: csv, xlsx",
        });
      }

      let timeRange;
      if (period === "last-month") {
        timeRange = this.service.getLastMonthRange();
      }

      const exportResult = await this.service.exportBorrowingProcesses(
        format as "csv" | "xlsx",
        timeRange
      );

      // Set headers for file download
      res.setHeader("Content-Type", exportResult.contentType);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${exportResult.filename}"`
      );
      res.setHeader("Content-Length", exportResult.buffer.length);

      // Send the file buffer
      res.status(200).send(exportResult.buffer);
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to export borrowing processes",
      });
    }
  }

  // Preview export data (JSON format for testing)
  async previewOverdueLoans(req: Request, res: Response) {
    try {
      const { period } = req.query;
      let timeRange;

      if (period === "last-month") {
        timeRange = this.service.getLastMonthRange();
      }

      const overdueLoans = await this.service.getOverdueLoansForExport(
        timeRange
      );

      res.status(200).json({
        message: "Overdue loans preview data",
        timeRange: timeRange || "all-time",
        count: overdueLoans.length,
        data: overdueLoans,
      });
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to preview overdue loans",
      });
    }
  }

  // Preview export data (JSON format for testing)
  async previewBorrowingProcesses(req: Request, res: Response) {
    try {
      const { period } = req.query;
      let timeRange;

      if (period === "last-month") {
        timeRange = this.service.getLastMonthRange();
      }

      const borrowingProcesses =
        await this.service.getBorrowingProcessesForExport(timeRange);

      res.status(200).json({
        message: "Borrowing processes preview data",
        timeRange: timeRange || "all-time",
        count: borrowingProcesses.length,
        data: borrowingProcesses,
      });
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Failed to preview borrowing processes",
      });
    }
  }
}
