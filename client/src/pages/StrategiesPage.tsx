import { useState, useEffect } from "react";
import DebtStrategySelector from "@/components/DebtStrategySelector";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { TrendingUp, DollarSign, Calendar, TrendingDown } from "lucide-react";
import type { Debt, DebtStrategy } from "@/components/DebtCard";

export default function StrategiesPage() {
  // todo: remove mock functionality - get from actual debts
  const [debts, setDebts] = useState<Debt[]>([
    {
      id: '1',
      name: 'Credit Card - Chase',
      originalAmount: 5000,
      currentBalance: 3250,
      interestRate: 18.99,
      minimumPayment: 125,
      strategy: 'avalanche',
    },
    {
      id: '2',
      name: 'Student Loan',
      originalAmount: 12000,
      currentBalance: 8500,
      interestRate: 5.5,
      minimumPayment: 200,
      strategy: 'normal',
    },
    {
      id: '3',
      name: 'Car Loan',
      originalAmount: 8000,
      currentBalance: 4000,
      interestRate: 7.2,
      minimumPayment: 225,
      strategy: 'snowball',
    },
  ]);

  const [projections, setProjections] = useState({
    totalInterest: 0,
    payoffDate: '',
    monthsToPayoff: 0,
  });

  const handleStrategyChange = (debtId: string, strategy: DebtStrategy, customExtraPayment?: number) => {
    setDebts(prevDebts =>
      prevDebts.map(debt =>
        debt.id === debtId
          ? { ...debt, strategy, customExtraPayment }
          : debt
      )
    );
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
