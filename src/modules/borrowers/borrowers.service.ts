// Business logic for borrowers (CRUD and listing) using Prisma.
import { Borrower } from "@prisma/client";
import { PrismaClient } from "@prisma/client";

export default class BorrowerService {
  constructor(private prisma: PrismaClient) {}

  async createBorrower(data: Omit<Borrower, "id" | "registeredAt" | "loans">) {
    // Validate email uniqueness
    const existingBorrower = await this.prisma.borrower.findUnique({
      where: { email: data.email },
    });

    if (existingBorrower) {
      throw new Error("Email already registered");
    }

    // Set default maxBooks if not provided
    const borrowerData = {
      ...data,
      maxBooks: data.maxBooks || 3,
    };

    const borrower = await this.prisma.borrower.create({ data: borrowerData });
    return borrower;
  }

  async updateBorrower(
    id: number,
    data: Partial<Omit<Borrower, "id" | "registeredAt">>
  ) {
    // Check if borrower exists
    const existingBorrower = await this.prisma.borrower.findUnique({
      where: { id },
    });
    if (!existingBorrower) {
      throw new Error("Borrower not found");
    }

    // If updating email, check uniqueness
    if (data.email && data.email !== existingBorrower.email) {
      const emailExists = await this.prisma.borrower.findUnique({
        where: { email: data.email },
      });
      if (emailExists) {
        throw new Error("Email already registered");
      }
    }

    // If updating maxBooks, ensure it's not less than current active loans
    if (data.maxBooks !== undefined) {
      const currentLoans = await this.prisma.loan.count({
        where: { borrowerId: id, returnDate: null },
      });

      if (data.maxBooks < currentLoans) {
        throw new Error(
          `Cannot set maxBooks to ${data.maxBooks} while borrower has ${currentLoans} active loans`
        );
      }
    }

    const borrower = await this.prisma.borrower.update({ where: { id }, data });
    return borrower;
  }

  async deleteBorrower(id: number) {
    // Check if borrower has active loans
    const activeLoans = await this.prisma.loan.count({
      where: { borrowerId: id, returnDate: null },
    });

    if (activeLoans > 0) {
      throw new Error(
        `Cannot delete borrower with ${activeLoans} active loan(s)`
      );
    }

    const borrower = await this.prisma.borrower.delete({ where: { id } });
    return borrower;
  }

  async getBorrower(id: number) {
    const borrower = await this.prisma.borrower.findUnique({
      where: { id },
      include: {
        loans: {
          where: { returnDate: null },
          include: {
            book: { select: { title: true, author: true, isbn: true } },
          },
          orderBy: { dueDate: "asc" },
        },
      },
    });

    if (!borrower) {
      throw new Error("Borrower not found");
    }

    return borrower;
  }

  async listBorrowers(page: number, limit: number) {
    const [borrowers, total] = await Promise.all([
      this.prisma.borrower.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
        orderBy: { name: "asc" },
      }),
      this.prisma.borrower.count(),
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
      this.prisma.borrower.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
          ],
        },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { loans: { where: { returnDate: null } } },
          },
        },
        orderBy: { name: "asc" },
      }),
      this.prisma.borrower.count({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
          ],
        },
      }),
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
    const borrower = await this.prisma.borrower.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        maxBooks: true,
        registeredAt: true,
        loans: {
          select: {
            borrowDate: true,
            returnDate: true,
            dueDate: true,
            isOverdue: true,
          },
        },
      },
    });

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
