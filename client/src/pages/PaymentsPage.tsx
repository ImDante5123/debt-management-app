import { useQuery } from "@tanstack/react-query";
import PaymentHistoryList, { type Payment } from "@/components/PaymentHistoryList";
import ThemeToggle from "@/components/ThemeToggle";

// Database payment type (from API)
interface DbPayment {
  id: string;
  debtId: string;
  amount: string;
  type: string;
  principalPaid: string;
  interestPaid: string;
  balanceAfter: string;
  createdAt: string;
  debtName: string;
}

// Map database payment to UI payment
function mapDbPaymentToUiPayment(dbPayment: DbPayment): Payment {
  return {
    id: dbPayment.id,
    debtId: dbPayment.debtId,
    debtName: dbPayment.debtName,
    amount: parseFloat(dbPayment.amount),
    date: dbPayment.createdAt,
    principal: parseFloat(dbPayment.principalPaid),
    interest: parseFloat(dbPayment.interestPaid),
    balanceAfter: parseFloat(dbPayment.balanceAfter),
  };
}

export default function PaymentsPage() {
  // Fetch payments
  const { data: dbPayments, isLoading } = useQuery<DbPayment[]>({
    queryKey: ["/api/payments"],
  });

  const payments = dbPayments ? dbPayments.map(mapDbPaymentToUiPayment) : [];

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalPrincipal = payments.reduce((sum, p) => sum + p.principal, 0);
  const totalInterest = payments.reduce((sum, p) => sum + p.interest, 0);

  if (isLoading) {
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
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Loading payments...</p>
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
                  ${totalPrincipal.toFixed(2)}
                </p>
              </div>
              <div className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Interest</p>
                <p className="font-mono text-lg font-bold text-warning" data-testid="stat-total-interest">
                  ${totalInterest.toFixed(2)}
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
