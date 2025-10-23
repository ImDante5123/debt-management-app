import { useState } from "react";
import PaymentHistoryList, { type Payment } from "@/components/PaymentHistoryList";
import ThemeToggle from "@/components/ThemeToggle";
import type { Debt } from "@/components/DebtCard";

interface PaymentsPageProps {
  debts: Debt[];
}

export default function PaymentsPage({ debts }: PaymentsPageProps) {
  // todo: remove mock functionality - fetch from API
  const [payments] = useState<Payment[]>([
    {
      id: '1',
      debtId: '1',
      debtName: 'Credit Card - Chase',
      amount: 200,
      date: '2025-10-15',
      principal: 148.52,
      interest: 51.48,
      balanceAfter: 3050,
    },
    {
      id: '2',
      debtId: '2',
      debtName: 'Student Loan',
      amount: 350,
      date: '2025-10-10',
      principal: 320.15,
      interest: 29.85,
      balanceAfter: 8450,
    },
    {
      id: '3',
      debtId: '3',
      debtName: 'Car Loan',
      amount: 225,
      date: '2025-10-05',
      principal: 201.00,
      interest: 24.00,
      balanceAfter: 4225,
    },
    {
      id: '4',
      debtId: '1',
      debtName: 'Credit Card - Chase',
      amount: 150,
      date: '2025-09-15',
      principal: 99.12,
      interest: 50.88,
      balanceAfter: 3250,
    },
  ]);

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalPrincipal = payments.reduce((sum, p) => sum + p.principal, 0);
  const totalInterest = payments.reduce((sum, p) => sum + p.interest, 0);

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-bold" data-testid="text-page-title">Payment History</h1>
            <p className="text-xs text-muted-foreground">Track all your payments</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-20">
        <div className="max-w-md mx-auto p-4 space-y-6">
          {payments.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Total Paid</p>
                <p className="font-mono text-lg font-bold" data-testid="stat-total-paid">
                  ${totalPaid.toLocaleString()}
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Principal</p>
                <p className="font-mono text-lg font-bold text-success" data-testid="stat-total-principal">
                  ${totalPrincipal.toFixed(0)}
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Interest</p>
                <p className="font-mono text-lg font-bold text-warning" data-testid="stat-total-interest">
                  ${totalInterest.toFixed(0)}
                </p>
              </div>
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold mb-3">Recent Payments</h2>
            <PaymentHistoryList payments={payments} />
          </div>
        </div>
      </main>
    </div>
  );
}
