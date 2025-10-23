import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import BottomNav from "@/components/BottomNav";
import DebtsPage from "@/pages/DebtsPage";
import StrategiesPage from "@/pages/StrategiesPage";
import PaymentsPage from "@/pages/PaymentsPage";
import SettingsPage from "@/pages/SettingsPage";
import type { Debt, DebtStrategy } from "@/components/DebtCard";

function AppContent() {
  const [activeTab, setActiveTab] = useState("debts");
  const { toast } = useToast();
  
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

  const handlePaymentSubmit = (payment: { 
    debtId: string; 
    amount: number; 
    date: string;
    paymentType: 'regular' | 'extra-principal';
  }) => {
    const debt = debts.find(d => d.id === payment.debtId);
    if (!debt) return;

    let newBalance = debt.currentBalance;
    
    if (payment.paymentType === 'regular') {
      // Regular payment: covers interest first, then principal
      const monthlyInterest = debt.currentBalance * (debt.interestRate / 100 / 12);
      const principal = Math.max(0, payment.amount - monthlyInterest);
      newBalance = Math.max(0, debt.currentBalance - principal);
    } else {
      // Extra principal: full amount goes to principal
      newBalance = Math.max(0, debt.currentBalance - payment.amount);
    }

    setDebts(debts.map(d => 
      d.id === payment.debtId 
        ? { ...d, currentBalance: newBalance }
        : d
    ));

    const paymentTypeLabel = payment.paymentType === 'regular' ? 'regular' : 'extra principal';
    toast({
      title: "Payment Logged",
      description: `$${payment.amount} ${paymentTypeLabel} payment recorded for ${debt.name}`,
    });
  };

  const handleStrategyChange = (debtId: string, strategy: DebtStrategy, customExtraPayment?: number) => {
    setDebts(debts.map(d => 
      d.id === debtId 
        ? { ...d, strategy, customExtraPayment }
        : d
    ));
  };

  const renderPage = () => {
    switch (activeTab) {
      case "debts":
        return (
          <DebtsPage 
            debts={debts}
            onAddDebt={handleAddDebt}
            onUpdateDebt={handleUpdateDebt}
            onDeleteDebt={handleDeleteDebt}
            onPaymentSubmit={handlePaymentSubmit}
          />
        );
      case "strategies":
        return (
          <StrategiesPage 
            debts={debts}
            onStrategyChange={handleStrategyChange}
          />
        );
      case "payments":
        return <PaymentsPage debts={debts} />;
      case "settings":
        return <SettingsPage />;
      default:
        return (
          <DebtsPage 
            debts={debts}
            onAddDebt={handleAddDebt}
            onUpdateDebt={handleUpdateDebt}
            onDeleteDebt={handleDeleteDebt}
            onPaymentSubmit={handlePaymentSubmit}
          />
        );
    }
  };

  return (
    <div className="relative">
      {renderPage()}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
