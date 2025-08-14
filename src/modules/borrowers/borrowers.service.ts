// Business logic for borrowers (CRUD and listing) using Prisma.
import { Borrower } from "@prisma/client";
import { BorrowerRepository } from "../../repositories";

export default class BorrowerService {
  constructor(private borrowerRepo: BorrowerRepository) {}

  async createBorrower(data: Omit<Borrower, "id" | "registeredAt" | "loans">) {
    const existingBorrower = await this.borrowerRepo.findByEmail(data.email);

    if (existingBorrower) {
      throw new Error("Email already registered");
    }

    const borrowerData = {
      ...data,
      maxBooks: data.maxBooks || 3,
    };

    const borrower = await this.borrowerRepo.create(borrowerData);
    return borrower;
  }

  async updateBorrower(
    id: number,
    data: Partial<Omit<Borrower, "id" | "registeredAt">>
  ) {
    const existingBorrower = await this.borrowerRepo.findById(id);
    if (!existingBorrower) {
      throw new Error("Borrower not found");
    }

    if (data.email && data.email !== existingBorrower.email) {
      const emailExists = await this.borrowerRepo.findByEmail(data.email);
      if (emailExists) {
        throw new Error("Email already registered");
      }
    }

    if (data.maxBooks !== undefined) {
      const currentLoans = await this.borrowerRepo.countActiveLoans(id);

      if (data.maxBooks < currentLoans) {
        throw new Error(
          `Cannot set maxBooks to ${data.maxBooks} while borrower has ${currentLoans} active loans`
        );
      }
    }

    const borrower = await this.borrowerRepo.update(id, data);
    return borrower;
  }

  async deleteBorrower(id: number) {
    const activeLoans = await this.borrowerRepo.countActiveLoans(id);

    if (activeLoans > 0) {
      throw new Error(
        `Cannot delete borrower with ${activeLoans} active loan(s)`
      );
    }

    const borrower = await this.borrowerRepo.delete(id);
    return borrower;
  }

  async getBorrower(id: number) {
    const borrower = await this.borrowerRepo.findDetailedById(id);

    if (!borrower) {
      throw new Error("Borrower not found");
    }

    return borrower;
  }

  async listBorrowers(page: number, limit: number) {
    const [borrowers, total] = await Promise.all([
      this.borrowerRepo.listWithCounts((page - 1) * limit, limit),
      this.borrowerRepo.count(),
    ]);

    return {
      borrowers,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async searchBorrowers(query: string, page: number, limit: number) {
    const [borrowers, total] = await Promise.all([
      this.borrowerRepo.search(query, (page - 1) * limit, limit),
      this.borrowerRepo.countSearch(query),
    ]);

    return {
      borrowers,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async getBorrowerStats(id: number) {
    const borrower = await this.borrowerRepo.getStats(id);

    if (!borrower) {
      throw new Error("Borrower not found");
    }

    const totalLoans = borrower.loans.length;
    const activeLoans = borrower.loans.filter(
      (loan) => !loan.returnDate
    ).length;
    const overdueLoans = borrower.loans.filter((loan) => loan.isOverdue).length;
    const returnedLoans = totalLoans - activeLoans;
    const onTimeReturns = borrower.loans.filter(
      (loan) => loan.returnDate && loan.returnDate <= loan.dueDate
    ).length;

    return {
      ...borrower,
      stats: {
        totalLoans,
        activeLoans,
        overdueLoans,
        returnedLoans,
        onTimeReturns,
        onTimeReturnRate:
          returnedLoans > 0
            ? ((onTimeReturns / returnedLoans) * 100).toFixed(1)
            : 0,
      },
    };
  }
}
