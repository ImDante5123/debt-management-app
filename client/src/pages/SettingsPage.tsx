import ThemeToggle from "@/components/ThemeToggle";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Trash2, Download, Info } from "lucide-react";

export default function SettingsPage() {
  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      console.log('Clear all data');
      // todo: implement data clearing
    }
  };

  const handleExportData = () => {
    console.log('Export data as CSV');
    // todo: implement data export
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
              Data Management
            </h2>
            <div className="space-y-3">
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Download className="w-4 h-4 text-muted-foreground" />
                      <p className="font-medium">Export Data</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Download your debts and payment history as CSV
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportData}
                    data-testid="button-export-data"
                  >
                    Export
                  </Button>
                </div>
              </Card>

              <Card className="p-4 border-destructive/20">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Trash2 className="w-4 h-4 text-destructive" />
                      <p className="font-medium text-destructive">Clear All Data</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Permanently delete all debts and payment history
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleClearData}
                    data-testid="button-clear-data"
                  >
                    Clear
                  </Button>
                </div>
              </Card>
            </div>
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
                  <p className="font-medium mb-1">Debt Manager</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    A comprehensive tool to track multiple debts, log payments, and compare payoff strategies. 
                    All data is stored locally in your browser.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Version 1.0.0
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
