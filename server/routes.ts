// Reference: blueprint:javascript_log_in_with_replit
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertDebtSchema, insertPaymentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Debt routes (all protected)
  app.get("/api/debts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const debts = await storage.getDebtsByUserId(userId);
      res.json(debts);
    } catch (error) {
      console.error("Error fetching debts:", error);
      res.status(500).json({ message: "Failed to fetch debts" });
    }
  });

  app.post("/api/debts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const debtData = insertDebtSchema.parse(req.body);
      const debt = await storage.createDebt(userId, debtData);
      res.json(debt);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid debt data", errors: error.errors });
      }
      console.error("Error creating debt:", error);
      res.status(500).json({ message: "Failed to create debt" });
    }
  });

  app.patch("/api/debts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify user has access to debt (owner or collaborator)
      const hasAccess = await storage.canUserAccessDebt(userId, id);
      if (!hasAccess) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const debtData = insertDebtSchema.partial().parse(req.body);
      const debt = await storage.updateDebt(id, debtData);
      res.json(debt);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid debt data", errors: error.errors });
      }
      console.error("Error updating debt:", error);
      res.status(500).json({ message: "Failed to update debt" });
    }
  });

  app.delete("/api/debts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify debt belongs to user
      const existingDebt = await storage.getDebt(id);
      if (!existingDebt) {
        return res.status(404).json({ message: "Debt not found" });
      }
      if (existingDebt.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteDebt(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting debt:", error);
      res.status(500).json({ message: "Failed to delete debt" });
    }
  });

  // Payment routes (all protected)
  app.get("/api/payments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const payments = await storage.getPaymentsByUserId(userId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.get("/api/debts/:debtId/payments", isAuthenticated, async (req: any, res) => {
    try {
      const { debtId } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify user has access to debt
      const hasAccess = await storage.canUserAccessDebt(userId, debtId);
      if (!hasAccess) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const payments = await storage.getPaymentsByDebtId(debtId);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.post("/api/debts/:debtId/payments", isAuthenticated, async (req: any, res) => {
    try {
      const { debtId } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify user has access to debt
      const hasAccess = await storage.canUserAccessDebt(userId, debtId);
      if (!hasAccess) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const paymentData = insertPaymentSchema.parse({
        ...req.body,
        debtId,
      });
      const payment = await storage.createPayment(paymentData);
      
      // Update debt balance
      await storage.updateDebt(debtId, {
        currentBalance: paymentData.balanceAfter.toString(),
      });

      res.json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid payment data", errors: error.errors });
      }
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  // Sharing routes (all protected)
  // Get active invite codes for a debt
  app.get("/api/debts/:id/invites", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify debt belongs to user (only owners can view invites)
      const debt = await storage.getDebt(id);
      if (!debt) {
        return res.status(404).json({ message: "Debt not found" });
      }
      if (debt.userId !== userId) {
        return res.status(403).json({ message: "Only the debt owner can view invites" });
      }

      const invites = await storage.getActiveInvitesByDebtId(id);
      res.json(invites);
    } catch (error) {
      console.error("Error fetching invites:", error);
      res.status(500).json({ message: "Failed to fetch invites" });
    }
  });

  // Generate invite code for a debt
  app.post("/api/debts/:id/share", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify debt belongs to user (only owners can share)
      const debt = await storage.getDebt(id);
      if (!debt) {
        return res.status(404).json({ message: "Debt not found" });
      }
      if (debt.userId !== userId) {
        return res.status(403).json({ message: "Only the debt owner can share it" });
      }

      const invite = await storage.createInvite(id, userId);
      res.json(invite);
    } catch (error) {
      console.error("Error creating invite:", error);
      res.status(500).json({ message: "Failed to create invite" });
    }
  });

  // Accept an invite code and join a shared debt
  app.post("/api/invites/accept", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { code } = req.body;

      if (!code || typeof code !== 'string') {
        return res.status(400).json({ message: "Invalid invite code" });
      }

      const sharedDebt = await storage.acceptInvite(code, userId);
      
      if (!sharedDebt) {
        return res.status(404).json({ message: "Invalid or expired invite code" });
      }

      res.json({ message: "Successfully joined shared debt", sharedDebt });
    } catch (error) {
      console.error("Error accepting invite:", error);
      res.status(500).json({ message: "Failed to accept invite" });
    }
  });

  // Get list of users who have access to a debt
  app.get("/api/debts/:id/shared", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify user has access to debt
      const hasAccess = await storage.canUserAccessDebt(userId, id);
      if (!hasAccess) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const sharedUsers = await storage.getSharedUsersByDebtId(id);
      res.json(sharedUsers);
    } catch (error) {
      console.error("Error fetching shared users:", error);
      res.status(500).json({ message: "Failed to fetch shared users" });
    }
  });

  // Remove shared access for a user
  app.delete("/api/debts/:id/shared/:targetUserId", isAuthenticated, async (req: any, res) => {
    try {
      const { id, targetUserId } = req.params;
      const userId = req.user.claims.sub;
      
      // Verify debt belongs to user (only owners can remove access)
      const debt = await storage.getDebt(id);
      if (!debt) {
        return res.status(404).json({ message: "Debt not found" });
      }
      if (debt.userId !== userId) {
        return res.status(403).json({ message: "Only the debt owner can remove shared access" });
      }

      await storage.removeSharedAccess(id, targetUserId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing shared access:", error);
      res.status(500).json({ message: "Failed to remove shared access" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
