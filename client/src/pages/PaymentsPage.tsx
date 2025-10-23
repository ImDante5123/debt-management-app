import ThemeToggle from "@/components/ThemeToggle";
import { DollarSign, History } from "lucide-react";

export default function PaymentsPage() {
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
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <History className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-2">Coming Soon</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Payment history tracking will be available in the next update.
            </p>
            <p className="text-sm text-muted-foreground">
              For now, log payments from the Debts page.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
