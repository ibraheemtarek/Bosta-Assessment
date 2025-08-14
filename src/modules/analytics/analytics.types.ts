// Types for analytics and reporting data

export interface LibraryOverview {
  totalBooks: number;
  availableBooks: number;
  totalBorrowers: number;
  activeLoans: number;
  overdueLoans: number;
  returnRate: number;
}

export interface BookPerformance {
  mostBorrowed: Array<{
    id: number;
    title: string;
    author: string;
    loanCount: number;
  }>;
  leastBorrowed: Array<{
    id: number;
    title: string;
    author: string;
    loanCount: number;
  }>;
  totalLoans: number;
  averageLoansPerBook: number;
}

export interface BorrowerInsights {
  activeBorrowers: number;
  inactiveBorrowers: number;
  topBorrowers: Array<{
    id: number;
    name: string;
    email: string;
    totalLoans: number;
    activeLoans: number;
  }>;
  overdueRisk: Array<{
    id: number;
    name: string;
    email: string;
    overdueCount: number;
  }>;
}

export interface LoanTrends {
  totalLoans: number;
  activeLoans: number;
  returnedLoans: number;
  overdueLoans: number;
  averageLoanDuration: number;
  returnRate: number;
}

export interface TimeRange {
  period: "day" | "week" | "month" | "year";
  startDate?: Date;
  endDate?: Date;
}

// Export and time-based filtering types
export interface ExportOptions {
  format: "csv" | "xlsx";
  timeRange?: TimeRange;
}

export interface OverdueLoanExport {
  id: number;
  bookTitle: string;
  bookAuthor: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowDate: string;
  dueDate: string;
  daysOverdue: number;
}

export interface BorrowingProcessExport {
  id: number;
  bookTitle: string;
  bookAuthor: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: "active" | "returned" | "overdue";
  loanDuration?: number;
}
