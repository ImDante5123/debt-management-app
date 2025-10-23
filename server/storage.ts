import {
  type User,
  type UpsertUser,
  type Debt,
  type InsertDebt,
  type Payment,
  type InsertPayment,
  users,
  debts,
  payments,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Debt operations
  getDebtsByUserId(userId: string): Promise<Debt[]>;
  getDebt(id: string): Promise<Debt | undefined>;
  createDebt(userId: string, debt: InsertDebt): Promise<Debt>;
  updateDebt(id: string, debt: Partial<InsertDebt>): Promise<Debt | undefined>;
  deleteDebt(id: string): Promise<void>;

  // Payment operations
  getPaymentsByDebtId(debtId: string): Promise<Payment[]>;
  getPaymentsByUserId(userId: string): Promise<Array<Payment & { debtName: string }>>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  deletePaymentsByDebtId(debtId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Debt operations
  async getDebtsByUserId(userId: string): Promise<Debt[]> {
    return await db
      .select()
      .from(debts)
      .where(eq(debts.userId, userId))
      .orderBy(desc(debts.createdAt));
  }

  async getDebt(id: string): Promise<Debt | undefined> {
    const [debt] = await db.select().from(debts).where(eq(debts.id, id));
    return debt;
  }

  async createDebt(userId: string, debtData: InsertDebt): Promise<Debt> {
    const [debt] = await db
      .insert(debts)
      .values({
        ...debtData,
        userId,
        currentBalance: debtData.totalOwed,
      })
      .returning();
    return debt;
  }

  async updateDebt(
    id: string,
    debtData: Partial<InsertDebt>
  ): Promise<Debt | undefined> {
    const [debt] = await db
      .update(debts)
      .set({
        ...debtData,
        updatedAt: new Date(),
      })
      .where(eq(debts.id, id))
      .returning();
    return debt;
  }

  async deleteDebt(id: string): Promise<void> {
    await db.delete(debts).where(eq(debts.id, id));
  }

  // Payment operations
  async getPaymentsByDebtId(debtId: string): Promise<Payment[]> {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.debtId, debtId))
      .orderBy(desc(payments.createdAt));
  }

  async getPaymentsByUserId(userId: string): Promise<Array<Payment & { debtName: string }>> {
    const result = await db
      .select({
        payment: payments,
        debtName: debts.name,
      })
      .from(payments)
      .innerJoin(debts, eq(payments.debtId, debts.id))
      .where(eq(debts.userId, userId))
      .orderBy(desc(payments.createdAt));

    return result.map((row: { payment: Payment; debtName: string }) => ({
      ...row.payment,
      debtName: row.debtName,
    }));
  }

  async createPayment(paymentData: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(paymentData).returning();
    return payment;
  }

  async deletePaymentsByDebtId(debtId: string): Promise<void> {
    await db.delete(payments).where(eq(payments.debtId, debtId));
  }
}

export const storage = new DatabaseStorage();
