import { useState, useEffect } from "react";
import StrategyCard, { type PayoffStrategy } from "@/components/StrategyCard";
import CustomStrategyDialog from "@/components/CustomStrategyDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { TrendingUp } from "lucide-react";
import type { Debt } from "@/components/DebtCard";

export default function StrategiesPage() {
  // todo: remove mock functionality - calculate from actual debts
  const [strategies, setStrategies] = useState<PayoffStrategy[]>([]);
  const [customDialogOpen, setCustomDialogOpen] = useState(false);

  // Mock debts for calculations
  const mockDebts: Debt[] = [
    {
      id: '1',
      name: 'Credit Card - Chase',
      originalAmount: 5000,
      currentBalance: 3250,
      interestRate: 18.99,
      minimumPayment: 125,
    },
    {
      id: '2',
      name: 'Student Loan',
      originalAmount: 12000,
      currentBalance: 8500,
      interestRate: 5.5,
      minimumPayment: 200,
    },
    {
      id: '3',
      name: 'Car Loan',
      originalAmount: 8000,
      currentBalance: 4000,
      interestRate: 7.2,
      minimumPayment: 225,
    },
  ];

  useEffect(() => {
    // Mock calculation - in real app, this would calculate based on actual debts
    const mockStrategies: PayoffStrategy[] = [
      {
        name: 'Normal',
        description: 'Pay minimum on all debts',
        totalInterest: 3250,
        payoffDate: 'Mar 2028',
        monthsToPayoff: 36,
      },
      {
        name: 'Avalanche',
        description: 'Pay highest interest rate first',
        totalInterest: 2450,
        payoffDate: 'Dec 2026',
        monthsToPayoff: 24,
        isRecommended: true,
      },
      {
        name: 'Snowball',
        description: 'Pay smallest balance first',
        totalInterest: 2680,
        payoffDate: 'Feb 2027',
        monthsToPayoff: 26,
      },
      {
        name: 'Custom',
        description: 'Set your own payment allocation',
        totalInterest: 2500,
        payoffDate: 'Jan 2027',
        monthsToPayoff: 25,
      },
    ];
    setStrategies(mockStrategies);
  }, []);

  const handleStrategyClick = (strategyName: string) => {
    if (strategyName === 'Custom') {
      setCustomDialogOpen(true);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-bold" data-testid="text-page-title">Payoff Strategies</h1>
            <p className="text-xs text-muted-foreground">Compare different approaches</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-20">
        <div className="max-w-md mx-auto p-4">
          {strategies.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-2">No Strategies Available</h3>
              <p className="text-sm text-muted-foreground">
                Add some debts first to see payoff strategies
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <p className="text-sm">
                  <span className="font-semibold text-primary">Avalanche Strategy</span> saves you the most money by paying off high-interest debts first.
                </p>
              </div>

              <div className="space-y-3">
                {strategies.map((strategy) => (
                  <div
                    key={strategy.name}
                    onClick={() => handleStrategyClick(strategy.name)}
                    className={strategy.name === 'Custom' ? 'cursor-pointer' : ''}
                    data-testid={`strategy-wrapper-${strategy.name.toLowerCase()}`}
                  >
                    <StrategyCard strategy={strategy} />
                    {strategy.name === 'Custom' && (
                      <p className="text-xs text-muted-foreground text-center mt-2">
                        Tap to customize allocation
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <h3 className="font-semibold mb-2 text-sm">How Strategies Work</h3>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <p>
                    <span className="font-semibold text-foreground">Normal:</span> Pay only minimum payments on all debts
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Avalanche:</span> Pay minimums + extra to highest interest rate debt
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Snowball:</span> Pay minimums + extra to smallest balance debt
                  </p>
                  <p>
                    <span className="font-semibold text-foreground">Custom:</span> Allocate extra payments however you choose
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <CustomStrategyDialog
        open={customDialogOpen}
        onClose={() => setCustomDialogOpen(false)}
        debts={mockDebts}
      />
    </div>
  );
}
