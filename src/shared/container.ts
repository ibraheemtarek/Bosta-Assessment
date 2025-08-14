// Centralized DI container for repositories and services
import { prisma } from "./database";

// Repositories
import {
  BookRepository,
  BorrowerRepository,
  LoanRepository,
} from "../repositories";

// Services
import BookService from "../modules/books/book.service";
import BorrowerService from "../modules/borrowers/borrowers.service";
import BorrowingService from "../modules/borrowing/borrowing.service";
import AnalyticsService from "../modules/analytics/analytics.service";

// Repository singletons
export const bookRepository = new BookRepository();
export const borrowerRepository = new BorrowerRepository();
export const loanRepository = new LoanRepository();

// Service singletons
export const bookService = new BookService(bookRepository, loanRepository);
export const borrowerService = new BorrowerService(borrowerRepository);
export const borrowingService = new BorrowingService(
  bookRepository,
  borrowerRepository,
  loanRepository
);
export const analyticsService = new AnalyticsService(prisma);
