import { Card } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import type { Debt } from "./DebtCard";

interface StrategyComparisonChartProps {
  debts: Debt[];
}

interface StrategyResult {
  strategy: string;
  months: number;
  totalInterest: number;
  totalPaid: number;
}

function calculateStrategyResults(debts: Debt[], extraPayment: number = 200): StrategyResult[] {
  if (debts.length === 0) return [];

  const results: StrategyResult[] = [];

  // Normal strategy (minimum payments only)
  const normalResult = calculatePayoffPlan(debts, 'normal', 0);
  results.push({
    strategy: 'Normal',
    months: normalResult.months,
    totalInterest: normalResult.totalInterest,
    totalPaid: normalResult.totalPaid,
  });

  // Avalanche strategy (extra to highest interest)
  const avalancheResult = calculatePayoffPlan(debts, 'avalanche', extraPayment);
  results.push({
    strategy: 'Avalanche',
    months: avalancheResult.months,
    totalInterest: avalancheResult.totalInterest,
    totalPaid: avalancheResult.totalPaid,
  });

  // Snowball strategy (extra to smallest balance)
  const snowballResult = calculatePayoffPlan(debts, 'snowball', extraPayment);
  results.push({
    strategy: 'Snowball',
    months: snowballResult.months,
    totalInterest: snowballResult.totalInterest,
    totalPaid: snowballResult.totalPaid,
  });

  return results;
}

function calculatePayoffPlan(
  debts: Debt[],
  strategy: 'normal' | 'avalanche' | 'snowball',
  extraPayment: number
) {
  // Make copies of debts
  const debtsCopy = debts.map(d => ({
    ...d,
    balance: d.currentBalance,
  }));

  let totalInterest = 0;
  let totalPaid = 0;
  let months = 0;
  let freedMinimums = 0;
  const maxMonths = 600;

  while (debtsCopy.some(d => d.balance > 0.01) && months < maxMonths) {
    // Determine which debt gets extra payment (and freed minimums)
    let targetDebtIndex = -1;

    if (strategy === 'avalanche') {
      // Highest interest rate first
      const activeDebts = debtsCopy.filter(d => d.balance > 0.01);
      if (activeDebts.length > 0) {
        const highestInterest = Math.max(...activeDebts.map(d => d.interestRate));
        targetDebtIndex = debtsCopy.findIndex(
          d => d.balance > 0.01 && d.interestRate === highestInterest
        );
      }
    } else if (strategy === 'snowball') {
      // Smallest balance first
      const activeDebts = debtsCopy.filter(d => d.balance > 0.01);
      if (activeDebts.length > 0) {
        const smallestBalance = Math.min(...activeDebts.map(d => d.balance));
        targetDebtIndex = debtsCopy.findIndex(
          d => d.balance > 0.01 && d.balance === smallestBalance
        );
      }
    }

    // Make payments on all debts
    debtsCopy.forEach((debt, index) => {
      if (debt.balance <= 0.01) return;

      const monthlyRate = debt.interestRate / 100 / 12;
      const interest = debt.balance * monthlyRate;
      
      let payment = debt.minimumPayment;
      
      // Add extra payment and freed minimums to target debt
      if (index === targetDebtIndex) {
        payment += extraPayment + freedMinimums;
      }

      // Principal cannot be negative
      const principal = Math.max(0, Math.min(payment - interest, debt.balance));

      totalInterest += interest;
      totalPaid += payment;
      
      const previousBalance = debt.balance;
      debt.balance = Math.max(0, debt.balance - principal);
      
      // If debt is paid off, free up its minimum payment for next debt
      if (previousBalance > 0.01 && debt.balance <= 0.01) {
        freedMinimums += debt.minimumPayment;
      }
    });

    months++;
  }

  return { months, totalInterest, totalPaid };
}

export default function StrategyComparisonChart({ debts }: StrategyComparisonChartProps) {
  const comparisonData = calculateStrategyResults(debts, 200);

  if (debts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h3 className="font-semibold mb-4 text-sm">Payoff Timeline Comparison</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Comparing strategies with $200 extra payment per month
        </p>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="strategy" className="text-xs" />
            <YAxis className="text-xs" label={{ value: 'Months', angle: -90, position: 'insideLeft' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))', 
                border: '1px solid hsl(var(--border))' 
              }}
            />
            <Bar dataKey="months" fill="hsl(var(--primary))" name="Months to Pay Off" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-4">
        <h3 className="font-semibold mb-4 text-sm">Total Interest Comparison</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="strategy" className="text-xs" />
            <YAxis className="text-xs" label={{ value: 'Interest ($)', angle: -90, position: 'insideLeft' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))', 
                border: '1px solid hsl(var(--border))' 
              }}
              formatter={(value: number) => `$${value.toFixed(0)}`}
            />
            <Bar dataKey="totalInterest" fill="hsl(var(--destructive))" name="Total Interest Paid" />
          </BarChart>
        </ResponsiveContainer>

        <div className="grid grid-cols-3 gap-3 mt-4">
          {comparisonData.map((result) => {
            const normalInterest = comparisonData.find(r => r.strategy === 'Normal')?.totalInterest || 0;
            const savings = normalInterest - result.totalInterest;
            
            return (
              <div key={result.strategy} className="text-center">
                <p className="text-xs text-muted-foreground mb-1">{result.strategy}</p>
                <p className="font-mono text-lg font-bold">
                  ${result.totalInterest.toFixed(0)}
                </p>
                {savings > 0 && (
                  <p className="text-xs text-success">
                    Save ${savings.toFixed(0)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
