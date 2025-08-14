// Analytics service for library management system
import { PrismaClient } from "@prisma/client";
import {
  BookRepository,
  BorrowerRepository,
  LoanRepository,
} from "../../repositories";
import * as XLSX from "xlsx";
import {
  LibraryOverview,
  BookPerformance,
  BorrowerInsights,
  LoanTrends,
  ExportOptions,
  OverdueLoanExport,
  BorrowingProcessExport,
  TimeRange,
} from "./analytics.types";

export default class AnalyticsService {
  private books: BookRepository;
  private borrowers: BorrowerRepository;
  private loans: LoanRepository;
  constructor(private prisma: PrismaClient) {
    this.books = new BookRepository();
    this.borrowers = new BorrowerRepository();
    this.loans = new LoanRepository();
  }

  // Get overall library statistics
  async getLibraryOverview(): Promise<LibraryOverview> {
    const [
      totalBooks,
      availableBooks,
      totalBorrowers,
      activeLoans,
      overdueLoans,
      totalLoans,
      returnedLoans,
    ] = await Promise.all([
      this.books.count(),
      this.books.countAvailable(),
      this.borrowers.count(),
      this.loans.count({ returnDate: null }),
      this.loans.count({ isOverdue: true }),
      this.loans.count(),
      this.loans.count({ returnDate: { not: null } }),
    ]);

    const returnRate = totalLoans > 0 ? returnedLoans / totalLoans : 0;

    return {
      totalBooks,
      availableBooks,
      totalBorrowers,
      activeLoans,
      overdueLoans,
      returnRate: Math.round(returnRate * 100) / 100,
    };
  }

  // Get book performance analytics
  async getBookPerformance(): Promise<BookPerformance> {
    // Get books with loan counts
    const booksWithLoans = await this.books.findWithLoanCountsOrderedDesc();

    const mostBorrowed = booksWithLoans.slice(0, 5).map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      loanCount: book._count.loans,
    }));

    const leastBorrowed = booksWithLoans
      .slice(-5)
      .reverse()
      .map((book) => ({
        id: book.id,
        title: book.title,
        author: book.author,
        loanCount: book._count.loans,
      }));

    const totalLoans = booksWithLoans.reduce(
      (sum, book) => sum + book._count.loans,
      0
    );
    const averageLoansPerBook =
      booksWithLoans.length > 0 ? totalLoans / booksWithLoans.length : 0;

    return {
      mostBorrowed,
      leastBorrowed,
      totalLoans,
      averageLoansPerBook: Math.round(averageLoansPerBook * 100) / 100,
    };
  }

  // Get borrower insights
  async getBorrowerInsights(): Promise<BorrowerInsights> {
    const [totalBorrowers, borrowersWithLoans, overdueBorrowers] =
      await Promise.all([
        this.borrowers.count(),
        this.borrowers.findManyWithLoansBasic(),
        this.borrowers.findOverdueBorrowersBasic(),
      ]);

    // Calculate active vs inactive borrowers
    const activeBorrowers = borrowersWithLoans.filter((borrower) =>
      borrower.loans.some((loan) => loan.returnDate === null)
    ).length;
    const inactiveBorrowers = totalBorrowers - activeBorrowers;

    // Get top borrowers by total loans
    const topBorrowers = borrowersWithLoans
      .map((borrower) => ({
        id: borrower.id,
        name: borrower.name,
        email: borrower.email,
        totalLoans: borrower.loans.length,
        activeLoans: borrower.loans.filter((loan) => loan.returnDate === null)
          .length,
      }))
      .sort((a, b) => b.totalLoans - a.totalLoans)
      .slice(0, 5);

    // Get overdue risk borrowers
    const overdueRisk = overdueBorrowers
      .map((borrower) => ({
        id: borrower.id,
        name: borrower.name,
        email: borrower.email,
        overdueCount: borrower.loans.length,
      }))
      .sort((a, b) => b.overdueCount - a.overdueCount)
      .slice(0, 5);

    return {
      activeBorrowers,
      inactiveBorrowers,
      topBorrowers,
      overdueRisk,
    };
  }

  // Get loan trends and statistics
  async getLoanTrends(): Promise<LoanTrends> {
    const [
      totalLoans,
      activeLoans,
      returnedLoans,
      overdueLoans,
      loanDurations,
    ] = await Promise.all([
      this.loans.count(),
      this.loans.count({ returnDate: null }),
      this.loans.count({ returnDate: { not: null } }),
      this.loans.count({ isOverdue: true }),
      this.loans.findReturnedDurations(),
    ]);

    // Calculate average loan duration
    const durations = loanDurations.map((loan) => {
      const borrowDate = new Date(loan.borrowDate);
      const returnDate = new Date(loan.returnDate!);
      return Math.ceil(
        (returnDate.getTime() - borrowDate.getTime()) / (1000 * 60 * 60 * 24)
      );
    });

    const averageLoanDuration =
      durations.length > 0
        ? durations.reduce((sum, duration) => sum + duration, 0) /
          durations.length
        : 0;

    const returnRate = totalLoans > 0 ? returnedLoans / totalLoans : 0;

    return {
      totalLoans,
      activeLoans,
      returnedLoans,
      overdueLoans,
      averageLoanDuration: Math.round(averageLoanDuration * 100) / 100,
      returnRate: Math.round(returnRate * 100) / 100,
    };
  }

  // Get overdue loans for export (with time filtering)
  async getOverdueLoansForExport(
    timeRange?: TimeRange
  ): Promise<OverdueLoanExport[]> {
    const whereClause: any = { isOverdue: true };

    if (timeRange?.startDate) {
      whereClause.borrowDate = { gte: timeRange.startDate };
    }
    if (timeRange?.endDate) {
      whereClause.borrowDate = {
        ...whereClause.borrowDate,
        lte: timeRange.endDate,
      };
    }

    const overdueLoans = await this.loans.listWithBookAndBorrower(whereClause);

    return overdueLoans.map((loan) => {
      const borrowDate = new Date(loan.borrowDate);
      const dueDate = new Date(loan.dueDate);
      const daysOverdue = Math.ceil(
        (new Date().getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        id: loan.id,
        bookTitle: loan.book.title,
        bookAuthor: loan.book.author,
        borrowerName: loan.borrower.name,
        borrowerEmail: loan.borrower.email,
        borrowDate: borrowDate.toISOString().split("T")[0],
        dueDate: dueDate.toISOString().split("T")[0],
        daysOverdue: Math.max(0, daysOverdue),
      };
    });
  }

  // Get borrowing processes for export (with time filtering)
  async getBorrowingProcessesForExport(
    timeRange?: TimeRange
  ): Promise<BorrowingProcessExport[]> {
    const whereClause: any = {};

    if (timeRange?.startDate) {
      whereClause.borrowDate = { gte: timeRange.startDate };
    }
    if (timeRange?.endDate) {
      whereClause.borrowDate = {
        ...whereClause.borrowDate,
        lte: timeRange.endDate,
      };
    }

    const loans = await this.loans.listWithBookAndBorrower(whereClause);

    return loans.map((loan) => {
      const borrowDate = new Date(loan.borrowDate);
      const dueDate = new Date(loan.dueDate);
      const returnDate = loan.returnDate ? new Date(loan.returnDate) : null;

      let status: "active" | "returned" | "overdue" = "active";
      if (returnDate) {
        status = "returned";
      } else if (loan.isOverdue) {
        status = "overdue";
      }

      let loanDuration: number | undefined;
      if (returnDate) {
        loanDuration = Math.ceil(
          (returnDate.getTime() - borrowDate.getTime()) / (1000 * 60 * 60 * 24)
        );
      }

      return {
        id: loan.id,
        bookTitle: loan.book.title,
        bookAuthor: loan.book.author,
        borrowerName: loan.borrower.name,
        borrowerEmail: loan.borrower.email,
        borrowDate: borrowDate.toISOString().split("T")[0],
        dueDate: dueDate.toISOString().split("T")[0],
        returnDate: returnDate
          ? returnDate.toISOString().split("T")[0]
          : undefined,
        status,
        loanDuration,
      };
    });
  }

  // Helper method to get last month date range
  getLastMonthRange(): TimeRange {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return {
      period: "month",
      startDate: lastMonth,
      endDate: thisMonth,
    };
  }

  // Export data to CSV format
  async exportToCSV(data: any[], filename: string): Promise<Buffer> {
    if (data.length === 0) {
      throw new Error("No data to export");
    }

    // Get headers from the first object
    const headers = Object.keys(data[0]).map((key) => ({
      id: key,
      title:
        key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, " $1"),
    }));

    // Create CSV content
    const csvContent = [
      headers.map((h) => h.title).join(","),
      ...data.map((row) =>
        headers
          .map((h) => {
            const value = row[h.id];
            // Handle values that might contain commas
            if (typeof value === "string" && value.includes(",")) {
              return `"${value}"`;
            }
            return value || "";
          })
          .join(",")
      ),
    ].join("\n");

    return Buffer.from(csvContent, "utf-8");
  }

  // Export data to XLSX format
  async exportToXLSX(data: any[], filename: string): Promise<Buffer> {
    if (data.length === 0) {
      throw new Error("No data to export");
    }

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Export Data");

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    return buffer;
  }

  // Export overdue loans with specified format
  async exportOverdueLoans(
    format: "csv" | "xlsx",
    timeRange?: TimeRange
  ): Promise<{ buffer: Buffer; filename: string; contentType: string }> {
    const data = await this.getOverdueLoansForExport(timeRange);
    const timeSuffix = timeRange ? "_last_month" : "_all_time";
    const filename = `overdue_loans${timeSuffix}.${format}`;

    let buffer: Buffer;
    let contentType: string;

    if (format === "csv") {
      buffer = await this.exportToCSV(data, filename);
      contentType = "text/csv";
    } else {
      buffer = await this.exportToXLSX(data, filename);
      contentType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    return { buffer, filename, contentType };
  }

  // Export borrowing processes with specified format
  async exportBorrowingProcesses(
    format: "csv" | "xlsx",
    timeRange?: TimeRange
  ): Promise<{ buffer: Buffer; filename: string; contentType: string }> {
    const data = await this.getBorrowingProcessesForExport(timeRange);
    const timeSuffix = timeRange ? "_last_month" : "_all_time";
    const filename = `borrowing_processes${timeSuffix}.${format}`;

    let buffer: Buffer;
    let contentType: string;

    if (format === "csv") {
      buffer = await this.exportToCSV(data, filename);
      contentType = "text/csv";
    } else {
      buffer = await this.exportToXLSX(data, filename);
      contentType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    return { buffer, filename, contentType };
  }
}
