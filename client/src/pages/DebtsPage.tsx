import { useState } from "react";
import DebtCard, { type Debt } from "@/components/DebtCard";
import SummaryStats from "@/components/SummaryStats";
import AddDebtDialog from "@/components/AddDebtDialog";
import PaymentDialog from "@/components/PaymentDialog";
import ThemeToggle from "@/components/ThemeToggle";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DebtsPageProps {
  debts: Debt[];
  onAddDebt: (newDebt: Omit<Debt, "id">) => void;
  onUpdateDebt: (updatedDebt: Debt) => void;
  onDeleteDebt: (debtId: string) => void;
  onPaymentSubmit: (payment: { 
    debtId: string; 
    amount: number; 
    date: string;
    paymentType: 'regular' | 'extra-principal';
  }) => void;
}

export default function DebtsPage({ 
  debts, 
  onAddDebt, 
  onUpdateDebt, 
  onDeleteDebt, 
  onPaymentSubmit 
}: DebtsPageProps) {
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);

  const totalDebt = debts.reduce((sum, debt) => sum + debt.currentBalance, 0);
  const totalMonthly = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
  const avgInterest = debts.length > 0 
    ? debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length 
    : 0;

  const handleLogPayment = (debt: Debt) => {
    setSelectedDebt(debt);
    setPaymentDialogOpen(true);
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
            <AddDebtDialog onAdd={onAddDebt} />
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
                onAdd={onAddDebt}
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
                  onDelete={onDeleteDebt}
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
        onSubmit={onPaymentSubmit}
      />

      {editingDebt && (
        <AddDebtDialog
          editDebt={editingDebt}
          onUpdate={(debt) => {
            onUpdateDebt(debt);
            setEditingDebt(null);
          }}
          trigger={<div />}
        />
      )}
    </div>
  );
}
