import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator, TrendingDown, Calendar, DollarSign } from "lucide-react";
import type { Debt } from "./DebtCard";

interface WhatIfCalculatorProps {
  debts: Debt[];
}

interface Projection {
  months: number;
  totalInterest: number;
  payoffDate: string;
  monthsSaved: number;
  interestSaved: number;
}

function calculateProjection(debts: Debt[], monthlyExtra: number): Projection {
  const debtsCopy = debts.map(d => ({ ...d, balance: d.currentBalance }));
  
  let totalInterest = 0;
  let months = 0;
  let freedMinimums = 0;
  const maxMonths = 600;

  while (debtsCopy.some(d => d.balance > 0.01) && months < maxMonths) {
    // Find highest interest debt (avalanche strategy)
    const activeDebts = debtsCopy.filter(d => d.balance > 0.01);
    if (activeDebts.length === 0) break;

    const highestInterest = Math.max(...activeDebts.map(d => d.interestRate));
    const targetDebt = debtsCopy.find(d => d.balance > 0.01 && d.interestRate === highestInterest);

    debtsCopy.forEach((debt) => {
      if (debt.balance <= 0.01) return;

      const monthlyRate = debt.interestRate / 100 / 12;
      const interest = debt.balance * monthlyRate;
      
      let payment = debt.minimumPayment;
      
      // Add extra payment and freed minimums to target debt
      if (debt === targetDebt) {
        payment += monthlyExtra + freedMinimums;
      }

      // Principal cannot be negative
      const principal = Math.max(0, Math.min(payment - interest, debt.balance));
      
      totalInterest += interest;
      
      const previousBalance = debt.balance;
      debt.balance = Math.max(0, debt.balance - principal);
      
      // If debt is paid off, free up its minimum payment for next debt
      if (previousBalance > 0.01 && debt.balance <= 0.01) {
        freedMinimums += debt.minimumPayment;
      }
    });

    months++;
  }

  const payoffDate = new Date();
  payoffDate.setMonth(payoffDate.getMonth() + months);

  return {
    months,
    totalInterest,
    payoffDate: payoffDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    monthsSaved: 0,
    interestSaved: 0,
  };
}

export default function WhatIfCalculator({ debts }: WhatIfCalculatorProps) {
  const [extraPayment, setExtraPayment] = useState("100");
  const [showResults, setShowResults] = useState(false);

  if (debts.length === 0) {
    return null;
  }

  const extraAmount = parseFloat(extraPayment || "0");
  const baselineProjection = calculateProjection(debts, 0);
  const withExtraProjection = calculateProjection(debts, extraAmount);

  const monthsSaved = baselineProjection.months - withExtraProjection.months;
  const interestSaved = baselineProjection.totalInterest - withExtraProjection.totalInterest;

  const handleCalculate = () => {
    setShowResults(true);
  };

  return (
    <Card className="p-4 bg-gradient-to-br from-success/5 to-success/10 border-success/20">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-5 h-5 text-success" />
        <h3 className="font-semibold text-sm">What-If Calculator</h3>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="extra-payment" className="text-xs">
            Extra Monthly Payment
          </Label>
          <div className="flex gap-2 mt-1">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                $
              </span>
              <Input
                id="extra-payment"
                type="number"
                value={extraPayment}
                onChange={(e) => setExtraPayment(e.target.value)}
                className="pl-6"
                placeholder="100"
                data-testid="input-extra-payment"
              />
            </div>
            <Button onClick={handleCalculate} size="default" data-testid="button-calculate">
              Calculate
            </Button>
          </div>
          <div className="flex gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExtraPayment("50")}
              data-testid="button-quick-50"
            >
              $50
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExtraPayment("100")}
              data-testid="button-quick-100"
            >
              $100
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExtraPayment("200")}
              data-testid="button-quick-200"
            >
              $200
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExtraPayment("500")}
              data-testid="button-quick-500"
            >
              $500
            </Button>
          </div>
        </div>

        {showResults && extraAmount > 0 && (
          <div className="space-y-3 pt-3 border-t border-success/20">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card rounded-md p-3 border border-border">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Time Saved</p>
                </div>
                <p className="font-mono text-2xl font-bold text-success" data-testid="text-months-saved">
                  {monthsSaved} mo
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Debt-free by {withExtraProjection.payoffDate}
                </p>
              </div>

              <div className="bg-card rounded-md p-3 border border-border">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Interest Saved</p>
                </div>
                <p className="font-mono text-2xl font-bold text-success" data-testid="text-interest-saved">
                  ${interestSaved.toFixed(0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  vs minimum payments
                </p>
              </div>
            </div>

            <div className="bg-success/10 rounded-md p-3">
              <p className="text-xs font-medium mb-1">Impact Summary</p>
              <p className="text-xs text-muted-foreground">
                By adding <span className="font-semibold">${extraAmount}</span> per month to your highest-interest debt,
                you'll save <span className="font-semibold">${interestSaved.toFixed(0)}</span> in interest and 
                become debt-free <span className="font-semibold">{monthsSaved} months sooner</span>.
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
