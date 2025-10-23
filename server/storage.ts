import {
  type User,
  type UpsertUser,
  type Debt,
  type InsertDebt,
  type Payment,
  type InsertPayment,
  type SharedDebt,
  type InsertSharedDebt,
  type Invite,
  type InsertInvite,
  users,
  debts,
  payments,
  sharedDebts,
  invites,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, or, sql, gt } from "drizzle-orm";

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

  // Sharing operations
  createInvite(debtId: string, createdBy: string): Promise<Invite>;
  getInviteByCode(code: string): Promise<Invite | undefined>;
  acceptInvite(code: string, userId: string): Promise<SharedDebt | null>;
  getSharedUsersByDebtId(debtId: string): Promise<Array<SharedDebt & { user: User }>>;
  removeSharedAccess(debtId: string, userId: string): Promise<void>;
  canUserAccessDebt(userId: string, debtId: string): Promise<boolean>;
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
    // Get debts owned by the user
    const ownedDebts = await db
      .select()
      .from(debts)
      .where(eq(debts.userId, userId))
      .orderBy(desc(debts.createdAt));

    // Get debts shared with the user
    const sharedDebtsResult = await db
      .select({ debt: debts })
      .from(sharedDebts)
      .innerJoin(debts, eq(sharedDebts.debtId, debts.id))
      .where(eq(sharedDebts.userId, userId));

    const sharedDebtsList = sharedDebtsResult.map(row => row.debt);

    // Combine and deduplicate (in case of edge cases)
    const allDebts = [...ownedDebts, ...sharedDebtsList];
    const uniqueDebts = Array.from(
      new Map(allDebts.map(debt => [debt.id, debt])).values()
    );

    // Sort by createdAt descending
    return uniqueDebts.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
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

  // Sharing operations
  async createInvite(debtId: string, createdBy: string): Promise<Invite> {
    // Generate a random 6-character code
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Set expiration to 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const [invite] = await db
      .insert(invites)
      .values({
        code,
        debtId,
        createdBy,
        expiresAt,
        status: "pending",
      })
      .returning();
    
    return invite;
  }

  async getInviteByCode(code: string): Promise<Invite | undefined> {
    const [invite] = await db
      .select()
      .from(invites)
      .where(eq(invites.code, code.toUpperCase()));
    return invite;
  }

  async getActiveInvitesByDebtId(debtId: string): Promise<Invite[]> {
    const now = new Date();
    const activeInvites = await db
      .select()
      .from(invites)
      .where(
        and(
          eq(invites.debtId, debtId),
          eq(invites.status, "pending"),
          gt(invites.expiresAt, now)
        )
      )
      .orderBy(desc(invites.createdAt));
    return activeInvites;
  }

  async acceptInvite(code: string, userId: string): Promise<SharedDebt | null> {
    const invite = await this.getInviteByCode(code);
    
    if (!invite) {
      return null;
    }

    // Check if invite is valid
    if (invite.status !== "pending" || new Date() > invite.expiresAt) {
      return null;
    }

    // Check if user already has access
    const existingAccess = await db
      .select()
      .from(sharedDebts)
      .where(
        and(
          eq(sharedDebts.userId, userId),
          eq(sharedDebts.debtId, invite.debtId)
        )
      );

    if (existingAccess.length > 0) {
      return existingAccess[0];
    }

    // Create shared debt entry
    const [sharedDebt] = await db
      .insert(sharedDebts)
      .values({
        userId,
        debtId: invite.debtId,
        role: "collaborator",
      })
      .returning();

    // Mark invite as accepted
    await db
      .update(invites)
      .set({ status: "accepted" })
      .where(eq(invites.id, invite.id));

    return sharedDebt;
  }

  async getSharedUsersByDebtId(debtId: string): Promise<Array<SharedDebt & { user: User }>> {
    const result = await db
      .select({
        sharedDebt: sharedDebts,
        user: users,
      })
      .from(sharedDebts)
      .innerJoin(users, eq(sharedDebts.userId, users.id))
      .where(eq(sharedDebts.debtId, debtId));

    return result.map(row => ({
      ...row.sharedDebt,
      user: row.user,
    }));
  }

  async removeSharedAccess(debtId: string, userId: string): Promise<void> {
    await db
      .delete(sharedDebts)
      .where(
        and(
          eq(sharedDebts.debtId, debtId),
          eq(sharedDebts.userId, userId)
        )
      );
  }

  async canUserAccessDebt(userId: string, debtId: string): Promise<boolean> {
    // Check if user owns the debt
    const debt = await this.getDebt(debtId);
    if (debt && debt.userId === userId) {
      return true;
    }

    // Check if user has shared access
    const [sharedDebt] = await db
      .select()
      .from(sharedDebts)
      .where(
        and(
          eq(sharedDebts.userId, userId),
          eq(sharedDebts.debtId, debtId)
        )
      );

    return !!sharedDebt;
  }
}

export const storage = new DatabaseStorage();
