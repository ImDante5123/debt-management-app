import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import DebtStrategySelector from "@/components/DebtStrategySelector";
import StrategyComparisonChart from "@/components/StrategyComparisonChart";
import WhatIfCalculator from "@/components/WhatIfCalculator";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { TrendingUp, DollarSign, Calendar, TrendingDown } from "lucide-react";
import type { Debt, DebtStrategy } from "@/components/DebtCard";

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

export default function StrategiesPage() {
  const [projections, setProjections] = useState({
    totalInterest: 0,
    payoffDate: '',
    monthsToPayoff: 0,
  });
  const { toast } = useToast();

  // Fetch debts
  const { data: dbDebts, isLoading } = useQuery<DbDebt[]>({
    queryKey: ["/api/debts"],
  });

  const debts = dbDebts ? dbDebts.map(mapDbDebtToUiDebt) : [];

  // Update strategy mutation
  const updateStrategyMutation = useMutation({
    mutationFn: async ({ debtId, strategy, customExtraPayment }: {
      debtId: string;
      strategy: DebtStrategy;
      customExtraPayment?: number;
    }) => {
      return await apiRequest("PATCH", `/api/debts/${debtId}`, {
        strategy,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      toast({
        title: "Strategy Updated",
        description: "Debt payoff strategy has been updated.",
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
        description: "Failed to update strategy. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStrategyChange = (debtId: string, strategy: DebtStrategy, customExtraPayment?: number) => {
    updateStrategyMutation.mutate({ debtId, strategy, customExtraPayment });
  };

  useEffect(() => {
    // Calculate overall projections based on individual debt strategies
    let totalInterest = 0;
    let maxMonths = 0;

    debts.forEach(debt => {
      let extraPayment = 0;
      
      // Determine extra payment based on strategy
      if (debt.strategy === 'custom' && debt.customExtraPayment) {
        extraPayment = debt.customExtraPayment;
      } else if (debt.strategy === 'avalanche' || debt.strategy === 'snowball') {
        // For demo, assume $200 extra for these strategies
        extraPayment = 200;
      }

      const totalPayment = debt.minimumPayment + extraPayment;
      let balance = debt.currentBalance;
      let months = 0;
      const monthlyRate = debt.interestRate / 100 / 12;

      while (balance > 0 && months < 600) {
        const interest = balance * monthlyRate;
        const principal = Math.min(totalPayment - interest, balance);
        
        if (principal <= 0) {
          months = 600;
          break;
        }

        totalInterest += interest;
        balance -= principal;
        months++;
      }

      maxMonths = Math.max(maxMonths, months);
    });

    const payoffDate = new Date();
    payoffDate.setMonth(payoffDate.getMonth() + maxMonths);

    setProjections({
      totalInterest: Math.round(totalInterest),
      monthsToPayoff: maxMonths,
      payoffDate: payoffDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    });
  }, [debts]);

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <header className="sticky top-0 z-40 bg-card border-b border-border">
          <div className="flex items-center justify-between p-4">
            <div>
              <h1 className="text-xl font-bold" data-testid="text-page-title">Payoff Strategies</h1>
              <p className="text-xs text-muted-foreground">Set strategy for each debt</p>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading strategies...</p>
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
            <h1 className="text-xl font-bold" data-testid="text-page-title">Payoff Strategies</h1>
            <p className="text-xs text-muted-foreground">Set strategy for each debt</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-20">
        <div className="max-w-md mx-auto p-4">
          {debts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-2">No Debts to Manage</h3>
              <p className="text-sm text-muted-foreground">
                Add some debts first to set payoff strategies
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <WhatIfCalculator debts={debts} />
              
              <StrategyComparisonChart debts={debts} />

              <Card className="p-4 bg-primary/5 border-primary/20">
                <h3 className="font-semibold mb-3 text-sm">Overall Projection</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="w-4 h-4" />
                      <span>Total Interest</span>
                    </div>
                    <span className="font-mono font-semibold" data-testid="text-total-interest">
                      ${projections.totalInterest.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>Debt-Free Date</span>
                    </div>
                    <span className="font-medium" data-testid="text-payoff-date">
                      {projections.payoffDate}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <TrendingDown className="w-4 h-4" />
                      <span>Time to Payoff</span>
                    </div>
                    <span className="font-medium" data-testid="text-months-payoff">
                      {projections.monthsToPayoff} months
                    </span>
                  </div>
                </div>
              </Card>

              <div>
                <h2 className="text-lg font-semibold mb-3">Individual Debt Strategies</h2>
                <div className="space-y-3">
                  {debts.map((debt) => (
                    <DebtStrategySelector
                      key={debt.id}
                      debt={debt}
                      onStrategyChange={handleStrategyChange}
                    />
                  ))}
                </div>
              </div>

              <Card className="p-4 bg-muted/50">
                <h3 className="font-semibold mb-2 text-sm">Strategy Types</h3>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <p>
                    <span className="font-semibold text-foreground">Normal:</span> Pay only minimum payments
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Avalanche:</span> Add extra payment to highest interest debt (saves most money)
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Snowball:</span> Add extra payment to smallest balance (builds momentum)
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Custom:</span> Set your own extra payment amount for this specific debt
                  </p>
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
