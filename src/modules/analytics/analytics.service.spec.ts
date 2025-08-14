// Unit tests for AnalyticsService
import AnalyticsService from "./analytics.service";
import { book, borrower, loan } from "../../shared/database";

jest.mock("../../shared/database", () => ({
  book: {
    count: jest.fn(),
    findMany: jest.fn(),
  },
  borrower: {
    count: jest.fn(),
    findMany: jest.fn(),
  },
  loan: {
    count: jest.fn(),
    findMany: jest.fn(),
  },
}));

describe("AnalyticsService", () => {
  const service = new AnalyticsService({
    borrower: {
      findMany: jest.fn(),
    },
  } as any);

  afterEach(() => jest.clearAllMocks());

  describe("getLibraryOverview", () => {
    it("should return library overview statistics", async () => {
      (book.count as jest.Mock)
        .mockResolvedValueOnce(100) // totalBooks
        .mockResolvedValueOnce(80); // availableBooks
      (borrower.count as jest.Mock).mockResolvedValue(50);
      (loan.count as jest.Mock)
        .mockResolvedValueOnce(30) // activeLoans
        .mockResolvedValueOnce(5) // overdueLoans
        .mockResolvedValueOnce(200) // totalLoans
        .mockResolvedValueOnce(170); // returnedLoans

      const result = await service.getLibraryOverview();

      expect(result).toEqual({
        totalBooks: 100,
        availableBooks: 80,
        totalBorrowers: 50,
        activeLoans: 30,
        overdueLoans: 5,
        returnRate: 0.85,
      });
    });
  });

  describe("getBookPerformance", () => {
    it("should return book performance analytics", async () => {
      const mockBooks = [
        { id: 1, title: "Book 1", author: "Author 1", _count: { loans: 10 } },
        { id: 2, title: "Book 2", author: "Author 2", _count: { loans: 5 } },
        { id: 3, title: "Book 3", author: "Author 3", _count: { loans: 2 } },
      ];

      (book.findMany as jest.Mock).mockResolvedValue(mockBooks);

      const result = await service.getBookPerformance();

      expect(result.mostBorrowed).toHaveLength(3);
      expect(result.leastBorrowed).toHaveLength(3);
      expect(result.totalLoans).toBe(17);
      expect(result.averageLoansPerBook).toBe(5.67);
    });
  });

  describe("getBorrowerInsights", () => {
    it("should return borrower insights", async () => {
      (borrower.count as jest.Mock).mockResolvedValue(10);

      const mockBorrowers = [
        {
          id: 1,
          name: "John Doe",
          email: "john@example.com",
          loans: [
            { id: 1, returnDate: null, isOverdue: false },
            { id: 2, returnDate: new Date(), isOverdue: false },
          ],
        },
      ];

      (borrower.findMany as jest.Mock)
        .mockResolvedValueOnce(mockBorrowers) // borrowersWithLoans
        .mockResolvedValueOnce([]); // overdueBorrowers

      const result = await service.getBorrowerInsights();

      expect(result.activeBorrowers).toBe(1);
      expect(result.inactiveBorrowers).toBe(9);
      expect(result.topBorrowers).toHaveLength(1);
      expect(result.overdueRisk).toHaveLength(0);
    });
  });

  describe("getLoanTrends", () => {
    it("should return loan trends", async () => {
      (loan.count as jest.Mock)
        .mockResolvedValueOnce(100) // totalLoans
        .mockResolvedValueOnce(20) // activeLoans
        .mockResolvedValueOnce(80) // returnedLoans
        .mockResolvedValueOnce(5); // overdueLoans

      const mockLoans = [
        {
          borrowDate: new Date("2024-01-01"),
          returnDate: new Date("2024-01-15"),
        },
        {
          borrowDate: new Date("2024-01-02"),
          returnDate: new Date("2024-01-20"),
        },
      ];

      (loan.findMany as jest.Mock).mockResolvedValue(mockLoans);

      const result = await service.getLoanTrends();

      expect(result.totalLoans).toBe(100);
      expect(result.activeLoans).toBe(20);
      expect(result.returnedLoans).toBe(80);
      expect(result.overdueLoans).toBe(5);
      expect(result.returnRate).toBe(0.8);
    });
  });
});
