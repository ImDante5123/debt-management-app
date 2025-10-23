import { useState } from "react";
import DebtCard, { type Debt } from "@/components/DebtCard";
import SummaryStats from "@/components/SummaryStats";
import AddDebtDialog from "@/components/AddDebtDialog";
import PaymentDialog from "@/components/PaymentDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function DebtsPage() {
  const { toast } = useToast();
  
  // todo: remove mock functionality - replace with API calls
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

  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);

  const totalDebt = debts.reduce((sum, debt) => sum + debt.currentBalance, 0);
  const totalMonthly = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
  const avgInterest = debts.length > 0 
    ? debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length 
    : 0;

  const handleAddDebt = (newDebt: Omit<Debt, "id">) => {
    const debt: Debt = {
      ...newDebt,
      id: Date.now().toString(),
      strategy: 'normal',
    };
    setDebts([...debts, debt]);
    toast({
      title: "Debt Added",
      description: `${debt.name} has been added to your list.`,
    });
  };

  const handleUpdateDebt = (updatedDebt: Debt) => {
    setDebts(debts.map(d => d.id === updatedDebt.id ? updatedDebt : d));
    setEditingDebt(null);
    toast({
      title: "Debt Updated",
      description: `${updatedDebt.name} has been updated.`,
    });
  };

  const handleDeleteDebt = (debtId: string) => {
    const debt = debts.find(d => d.id === debtId);
    setDebts(debts.filter(d => d.id !== debtId));
    toast({
      title: "Debt Deleted",
      description: `${debt?.name || 'Debt'} has been removed.`,
      variant: "destructive",
    });
  };

  const handleLogPayment = (debt: Debt) => {
    setSelectedDebt(debt);
    setPaymentDialogOpen(true);
  };

  const handlePaymentSubmit = (payment: { debtId: string; amount: number; date: string }) => {
    const debt = debts.find(d => d.id === payment.debtId);
    if (!debt) return;

    const monthlyInterest = debt.currentBalance * (debt.interestRate / 100 / 12);
    const principal = Math.max(0, payment.amount - monthlyInterest);
    const newBalance = Math.max(0, debt.currentBalance - principal);

    setDebts(debts.map(d => 
      d.id === payment.debtId 
        ? { ...d, currentBalance: newBalance }
        : d
    ));

    toast({
      title: "Payment Logged",
      description: `$${payment.amount} payment recorded for ${debt.name}`,
    });
  };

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
          <SummaryStats
            totalDebt={totalDebt}
            totalMonthlyPayment={totalMonthly}
            totalDebts={debts.length}
            avgInterestRate={avgInterest}
          />

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your Debts</h2>
            <AddDebtDialog onAdd={handleAddDebt} />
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
                onAdd={handleAddDebt}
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
                  onDelete={handleDeleteDebt}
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

      {editingDebt && (
        <AddDebtDialog
          editDebt={editingDebt}
          onUpdate={handleUpdateDebt}
          trigger={<div />}
        />
      )}
    </div>
  );
}
