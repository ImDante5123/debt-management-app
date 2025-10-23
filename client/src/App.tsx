// Reference: blueprint:javascript_log_in_with_replit
import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import BottomNav from "@/components/BottomNav";
import DebtsPage from "@/pages/DebtsPage";
import StrategiesPage from "@/pages/StrategiesPage";
import PaymentsPage from "@/pages/PaymentsPage";
import SettingsPage from "@/pages/SettingsPage";
import Landing from "@/pages/Landing";
import type { DebtStrategy } from "@/components/DebtCard";

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("debts");
  const { toast } = useToast();
  
  // Show landing page if not authenticated or loading
  if (isLoading || !isAuthenticated) {
    return <Landing />;
  }

  const renderPage = () => {
    switch (activeTab) {
      case "debts":
        return <DebtsPage />;
      case "strategies":
        return <StrategiesPage />;
      case "payments":
        return <PaymentsPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DebtsPage />;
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
