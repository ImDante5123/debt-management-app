import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calculator, TrendingDown, Target, CheckCircle2 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-8 max-w-md mx-auto">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold text-primary" data-testid="text-app-title">
            Debt Payoff Tracker
          </h1>
          <p className="text-lg text-muted-foreground" data-testid="text-app-tagline">
            Smart debt management made simple
          </p>
        </div>

        <div className="w-full space-y-4">
          <Card className="hover-elevate">
            <CardContent className="flex items-start gap-3 p-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calculator className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm" data-testid="text-feature-track">Track Multiple Debts</h3>
                <p className="text-xs text-muted-foreground">
                  Manage all your debts in one place with detailed payment tracking
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="flex items-start gap-3 p-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <TrendingDown className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm" data-testid="text-feature-interest">Smart Interest Tracking</h3>
                <p className="text-xs text-muted-foreground">
                  See exactly how much interest you're paying and saving
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="flex items-start gap-3 p-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm" data-testid="text-feature-strategies">Payoff Strategies</h3>
                <p className="text-xs text-muted-foreground">
                  Compare Avalanche, Snowball, and custom strategies to save money
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="flex items-start gap-3 p-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <CheckCircle2 className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm" data-testid="text-feature-projections">Detailed Projections</h3>
                <p className="text-xs text-muted-foreground">
                  View payment breakdowns, payoff dates, and total interest
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="w-full space-y-3">
          <Button
            className="w-full h-12 text-base"
            onClick={() => (window.location.href = "/api/login")}
            data-testid="button-login"
          >
            Get Started
          </Button>
          <p className="text-xs text-center text-muted-foreground" data-testid="text-login-note">
            Sign in with your Replit account to start tracking your debts
          </p>
        </div>
      </div>

      <footer className="p-4 text-center text-xs text-muted-foreground border-t">
        <p data-testid="text-footer">Built with care for better financial health</p>
      </footer>
    </div>
  );
}
