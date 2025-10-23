// Reference: blueprint:javascript_log_in_with_replit
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import DebtCard, { type Debt } from "@/components/DebtCard";
import SummaryStats from "@/components/SummaryStats";
import PortfolioProgress from "@/components/PortfolioProgress";
import AddDebtDialog from "@/components/AddDebtDialog";
import PaymentDialog from "@/components/PaymentDialog";
import MilestoneDialog from "@/components/MilestoneDialog";
import ShareDebtDialog from "@/components/ShareDebtDialog";
import JoinDebtDialog from "@/components/JoinDebtDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkMilestoneReached, triggerConfetti, type Milestone } from "@/lib/milestones";

// Database Debt type (from API)
interface DbDebt {
  id: string;
  userId: string;
  name: string;
  totalOwed: string;
  currentBalance: string;
  interestRate: string;
  minimumPayment: string;
  strategy: string;
  createdAt: string | null;
  updatedAt: string | null;
}

// Map database debt to UI debt
function mapDbDebtToUiDebt(dbDebt: DbDebt): Debt {
  return {
    id: dbDebt.id,
    name: dbDebt.name,
    originalAmount: parseFloat(dbDebt.totalOwed),
    currentBalance: parseFloat(dbDebt.currentBalance),
    interestRate: parseFloat(dbDebt.interestRate),
    minimumPayment: parseFloat(dbDebt.minimumPayment),
    strategy: dbDebt.strategy as Debt['strategy'],
  };
}

export default function DebtsPage() {
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [celebrationMilestone, setCelebrationMilestone] = useState<Milestone | null>(null);
  const [celebrationDebtName, setCelebrationDebtName] = useState("");
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [sharingDebt, setSharingDebt] = useState<Debt | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const { toast } = useToast();

  // Fetch debts
  const { data: dbDebts, isLoading } = useQuery<DbDebt[]>({
    queryKey: ["/api/debts"],
  });

  const debts = dbDebts ? dbDebts.map(mapDbDebtToUiDebt) : [];

  // Add debt mutation
  const addDebtMutation = useMutation({
    mutationFn: async (newDebt: Omit<Debt, "id">) => {
      return await apiRequest("POST", "/api/debts", {
        name: newDebt.name,
        totalOwed: newDebt.originalAmount.toString(),
        currentBalance: newDebt.originalAmount.toString(),
        interestRate: newDebt.interestRate.toString(),
        minimumPayment: newDebt.minimumPayment.toString(),
        strategy: newDebt.strategy || 'normal',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      toast({
        title: "Debt Added",
        description: "Your debt has been added successfully.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to add debt. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update debt mutation
  const updateDebtMutation = useMutation({
    mutationFn: async (debt: Debt) => {
      return await apiRequest("PATCH", `/api/debts/${debt.id}`, {
        name: debt.name,
        totalOwed: debt.originalAmount.toString(),
        currentBalance: debt.currentBalance.toString(),
        interestRate: debt.interestRate.toString(),
        minimumPayment: debt.minimumPayment.toString(),
        strategy: debt.strategy || 'normal',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      toast({
        title: "Debt Updated",
        description: "Your debt has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update debt. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete debt mutation
  const deleteDebtMutation = useMutation({
    mutationFn: async (debtId: string) => {
      return await apiRequest("DELETE", `/api/debts/${debtId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      toast({
        title: "Debt Deleted",
        description: "Your debt has been removed.",
        variant: "destructive",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete debt. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Calculate interest savings
  const calculateInterestSavings = (debt: Debt, extraPrincipal: number) => {
    const monthlyRate = debt.interestRate / 100 / 12;
    
    // Calculate WITHOUT extra payment
    let balanceWithout = debt.currentBalance;
    let monthsWithout = 0;
    let totalInterestWithout = 0;
    const maxMonths = 600;

    while (balanceWithout > 0.01 && monthsWithout < maxMonths) {
      const interest = balanceWithout * monthlyRate;
      const principal = Math.min(debt.minimumPayment - interest, balanceWithout);
      
      if (principal <= 0) break;
      
      totalInterestWithout += interest;
      balanceWithout -= principal;
      monthsWithout++;
    }

    // Calculate WITH extra payment
    let balanceWith = debt.currentBalance - extraPrincipal;
    let monthsWith = 0;
    let totalInterestWith = 0;

    while (balanceWith > 0.01 && monthsWith < maxMonths) {
      const interest = balanceWith * monthlyRate;
      const principal = Math.min(debt.minimumPayment - interest, balanceWith);
      
      if (principal <= 0) break;
      
      totalInterestWith += interest;
      balanceWith -= principal;
      monthsWith++;
    }

    return {
      interestSaved: Math.max(0, totalInterestWithout - totalInterestWith),
      monthsSaved: Math.max(0, monthsWithout - monthsWith),
    };
  };

  // Handle payment submission
  const handlePaymentSubmit = (payment: { 
    debtId: string; 
    amount: number; 
    date: string;
    paymentType: 'regular' | 'extra-principal';
  }) => {
    const debt = debts.find(d => d.id === payment.debtId);
    if (!debt) return;

    // Calculate previous progress
    const previousProgress = ((debt.originalAmount - debt.currentBalance) / debt.originalAmount) * 100;

    let principalPaid = 0;
    let interestPaid = 0;
    let newBalance = debt.currentBalance;
    let savings = null;
    
    if (payment.paymentType === 'regular') {
      // Regular payment: covers interest first, then principal
      const monthlyInterest = debt.currentBalance * (debt.interestRate / 100 / 12);
      principalPaid = Math.max(0, payment.amount - monthlyInterest);
      interestPaid = payment.amount - principalPaid;
      newBalance = Math.max(0, debt.currentBalance - principalPaid);
    } else {
      // Extra principal: full amount goes to principal
      principalPaid = payment.amount;
      interestPaid = 0;
      newBalance = Math.max(0, debt.currentBalance - payment.amount);
      
      // Calculate savings for extra principal payment
      savings = calculateInterestSavings(debt, payment.amount);
    }

    // Calculate new progress
    const newProgress = ((debt.originalAmount - newBalance) / debt.originalAmount) * 100;

    // Check for milestone
    const milestone = checkMilestoneReached(payment.debtId, previousProgress, newProgress);

    // Submit payment to API
    apiRequest("POST", `/api/debts/${payment.debtId}/payments`, {
      amount: payment.amount.toString(),
      type: payment.paymentType,
      principalPaid: principalPaid.toString(),
      interestPaid: interestPaid.toString(),
      balanceAfter: newBalance.toString(),
    }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      
      // Check if milestone reached
      if (milestone) {
        triggerConfetti();
        setCelebrationMilestone(milestone);
        setCelebrationDebtName(debt.name);
        setMilestoneDialogOpen(true);
      } else if (payment.paymentType === 'extra-principal' && savings) {
        // Show savings notification
        toast({
          title: "💰 Great Job! You Just Saved Money!",
          description: (
            <div className="space-y-1">
              <p className="font-semibold">
                By paying ${payment.amount.toLocaleString()} directly to principal:
              </p>
              <p>✓ You'll save ${savings.interestSaved.toFixed(2)} in interest</p>
              <p>✓ You'll pay off this debt {savings.monthsSaved} months sooner</p>
            </div>
          ),
          duration: 8000,
        });
      } else {
        const paymentTypeLabel = payment.paymentType === 'regular' ? 'regular' : 'extra principal';
        toast({
          title: "Payment Logged",
          description: `$${payment.amount} ${paymentTypeLabel} payment recorded for ${debt.name}`,
        });
      }
    }).catch((error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to log payment. Please try again.",
        variant: "destructive",
      });
    });
  };

  const handleLogPayment = (debt: Debt) => {
    setSelectedDebt(debt);
    setPaymentDialogOpen(true);
  };

  const handleShareDebt = (debt: Debt) => {
    setSharingDebt(debt);
    setShareDialogOpen(true);
  };

  const totalDebt = debts.reduce((sum, debt) => sum + debt.currentBalance, 0);
  const totalOriginal = debts.reduce((sum, debt) => sum + debt.originalAmount, 0);
  const totalMonthly = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
  const avgInterest = debts.length > 0 
    ? debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length 
    : 0;

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="sticky top-0 z-40 bg-card border-b border-border">
          <div className="flex items-center justify-between p-4">
            <div>
              <h1 className="text-xl font-bold" data-testid="text-page-title">Debt Manager</h1>
              <p className="text-xs text-muted-foreground">Track and payoff your debts</p>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading your debts...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-bold" data-testid="text-page-title">Debt Manager</h1>
            <p className="text-xs text-muted-foreground">Track and payoff your debts</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-20">
        <div className="max-w-md mx-auto p-4 space-y-6">
          {debts.length > 0 && (
            <PortfolioProgress 
              totalOriginal={totalOriginal}
              totalCurrent={totalDebt}
            />
          )}
          
          <SummaryStats
            totalDebt={totalDebt}
            totalMonthlyPayment={totalMonthly}
            totalDebts={debts.length}
            avgInterestRate={avgInterest}
          />

          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Your Debts</h2>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setJoinDialogOpen(true)}
                data-testid="button-join-shared-debt"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Join Debt
              </Button>
              <AddDebtDialog onAdd={(debt) => addDebtMutation.mutate(debt)} />
            </div>
          </div>

          {debts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                <Plus className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-2">No Debts Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add your first debt to start tracking
              </p>
              <AddDebtDialog
                onAdd={(debt) => addDebtMutation.mutate(debt)}
                trigger={
                  <Button data-testid="button-add-first-debt">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Debt
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="space-y-3">
              {debts.map((debt) => (
                <DebtCard
                  key={debt.id}
                  debt={debt}
                  onLogPayment={handleLogPayment}
                  onEdit={(debt) => setEditingDebt(debt)}
                  onDelete={(id) => deleteDebtMutation.mutate(id)}
                  onShare={handleShareDebt}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <PaymentDialog
        debt={selectedDebt}
        open={paymentDialogOpen}
        onClose={() => {
          setPaymentDialogOpen(false);
          setSelectedDebt(null);
        }}
        onSubmit={handlePaymentSubmit}
      />

      <MilestoneDialog
        open={milestoneDialogOpen}
        onClose={() => setMilestoneDialogOpen(false)}
        milestone={celebrationMilestone}
        debtName={celebrationDebtName}
      />

      {editingDebt && (
        <AddDebtDialog
          editDebt={editingDebt}
          onUpdate={(debt) => {
            updateDebtMutation.mutate(debt);
            setEditingDebt(null);
          }}
          trigger={<div />}
        />
      )}

      <ShareDebtDialog
        debtId={sharingDebt?.id || ""}
        debtName={sharingDebt?.name || ""}
        open={shareDialogOpen}
        onOpenChange={(open) => {
          setShareDialogOpen(open);
          if (!open) setSharingDebt(null);
        }}
      />

      <JoinDebtDialog
        open={joinDialogOpen}
        onOpenChange={setJoinDialogOpen}
      />
    </div>
  );
}
