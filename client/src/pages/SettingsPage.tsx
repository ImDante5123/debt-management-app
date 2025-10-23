import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { exportDebtsToCSV } from "@/lib/csvExport";
import type { Debt } from "@/components/DebtCard";
import { Moon, Sun, LogOut, Info, Download } from "lucide-react";

interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

interface DbDebt {
  id: string;
  userId: string;
  name: string;
  totalOwed: string;
  currentBalance: string;
  interestRate: string;
  minimumPayment: string;
  strategy: string;
}

function mapDbDebtToDebt(dbDebt: DbDebt): Debt {
  return {
    id: dbDebt.id,
    name: dbDebt.name,
    originalAmount: parseFloat(dbDebt.totalOwed),
    currentBalance: parseFloat(dbDebt.currentBalance),
    interestRate: parseFloat(dbDebt.interestRate),
    minimumPayment: parseFloat(dbDebt.minimumPayment),
    strategy: dbDebt.strategy as Debt['strategy'],
  };
}

export default function SettingsPage() {
  const { user } = useAuth();
  const typedUser = user as User | undefined;

  const { data: dbDebts } = useQuery<DbDebt[]>({
    queryKey: ["/api/debts"],
  });

  const debts = dbDebts?.map(mapDbDebtToDebt) || [];

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleExportCSV = () => {
    if (debts.length === 0) {
      return;
    }
    exportDebtsToCSV(debts);
  };

  const getUserInitials = () => {
    if (typedUser?.firstName && typedUser?.lastName) {
      return `${typedUser.firstName[0]}${typedUser.lastName[0]}`.toUpperCase();
    }
    if (typedUser?.email) {
      return typedUser.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-bold" data-testid="text-page-title">Settings</h1>
            <p className="text-xs text-muted-foreground">Manage your preferences</p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-20">
        <div className="max-w-md mx-auto p-4 space-y-6">
          <div>
            <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
              Account
            </h2>
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={typedUser?.profileImageUrl || undefined} alt="Profile" />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium" data-testid="text-user-name">
                    {typedUser?.firstName && typedUser?.lastName 
                      ? `${typedUser.firstName} ${typedUser.lastName}`
                      : typedUser?.email || 'User'}
                  </p>
                  {typedUser?.email && (
                    <p className="text-xs text-muted-foreground" data-testid="text-user-email">
                      {typedUser.email}
                    </p>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log Out
              </Button>
            </Card>
          </div>

          <div>
            <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
              Data Export
            </h2>
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                  <Download className="w-5 h-5 text-success" />
                </div>
                <div className="flex-1">
                  <p className="font-medium mb-1">Export to CSV</p>
                  <p className="text-xs text-muted-foreground mb-3">
                    Download all your debts as a CSV file for backup or analysis.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCSV}
                    disabled={debts.length === 0}
                    data-testid="button-export-csv"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Debts
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          <div>
            <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
              Appearance
            </h2>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Sun className="w-5 h-5 text-primary dark:hidden" />
                    <Moon className="w-5 h-5 text-primary hidden dark:block" />
                  </div>
                  <div>
                    <p className="font-medium">Theme</p>
                    <p className="text-xs text-muted-foreground">Toggle light/dark mode</p>
                  </div>
                </div>
                <ThemeToggle />
              </div>
            </Card>
          </div>

          <div>
            <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
              About
            </h2>
            <Card className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Info className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium mb-1">Debt Payoff Tracker</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A comprehensive tool to track multiple debts, log payments, and compare payoff strategies. 
                    Your data is securely stored and synced across devices.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Version 2.0.0
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
