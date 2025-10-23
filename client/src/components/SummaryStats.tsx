import { Card } from "@/components/ui/card";
import { DollarSign, TrendingDown, Calendar, CreditCard } from "lucide-react";

interface SummaryStatsProps {
  totalDebt: number;
  totalMonthlyPayment: number;
  totalDebts: number;
  avgInterestRate: number;
}

export default function SummaryStats({
  totalDebt,
  totalMonthlyPayment,
  totalDebts,
  avgInterestRate,
}: SummaryStatsProps) {
  const stats = [
    {
      label: "Total Debt",
      value: `$${totalDebt.toLocaleString()}`,
      icon: DollarSign,
      testId: "stat-total-debt",
    },
    {
      label: "Monthly Payment",
      value: `$${totalMonthlyPayment.toLocaleString()}`,
      icon: Calendar,
      testId: "stat-monthly-payment",
    },
    {
      label: "Active Debts",
      value: totalDebts.toString(),
      icon: CreditCard,
      testId: "stat-active-debts",
    },
    {
      label: "Avg Interest",
      value: `${avgInterestRate.toFixed(2)}%`,
      icon: TrendingDown,
      testId: "stat-avg-interest",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="p-4" data-testid={stat.testId}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                <p className="font-mono text-xl sm:text-2xl font-bold break-words" data-testid={`${stat.testId}-value`}>
                  {stat.value}
                </p>
              </div>
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
