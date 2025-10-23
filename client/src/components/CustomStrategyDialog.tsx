import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import type { Debt } from "./DebtCard";
import { DollarSign, Calendar, TrendingDown } from "lucide-react";

interface CustomStrategyDialogProps {
  open: boolean;
  onClose: () => void;
  debts: Debt[];
}

export default function CustomStrategyDialog({ open, onClose, debts }: CustomStrategyDialogProps) {
  const totalMinimumPayment = debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
  const [extraPayment, setExtraPayment] = useState(200);
  
  // Initialize allocations - equal split by default
  const [allocations, setAllocations] = useState<Record<string, number>>(
    debts.reduce((acc, debt) => ({
      ...acc,
      [debt.id]: Math.round(100 / debts.length)
    }), {})
  );

  const handleAllocationChange = (debtId: string, value: number) => {
    setAllocations(prev => ({
      ...prev,
      [debtId]: value
    }));
  };

  // Calculate results based on custom allocation
  const calculateCustomPayoff = () => {
    let totalInterest = 0;
    let maxMonths = 0;

    debts.forEach(debt => {
      const allocationPercent = allocations[debt.id] || 0;
      const extraForThisDebt = (extraPayment * allocationPercent) / 100;
      const totalPayment = debt.minimumPayment + extraForThisDebt;
      
      if (totalPayment <= 0) return;

      let balance = debt.currentBalance;
      let months = 0;
      const monthlyRate = debt.interestRate / 100 / 12;

      while (balance > 0 && months < 600) {
        const interest = balance * monthlyRate;
        const principal = Math.min(totalPayment - interest, balance);
        
        if (principal <= 0) {
          months = 600;
          break;
        }

        totalInterest += interest;
        balance -= principal;
        months++;
      }

      maxMonths = Math.max(maxMonths, months);
    });

    const payoffDate = new Date();
    payoffDate.setMonth(payoffDate.getMonth() + maxMonths);

    return {
      totalInterest: Math.round(totalInterest),
      monthsToPayoff: maxMonths,
      payoffDate: payoffDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    };
  };

  const results = calculateCustomPayoff();
  const totalAllocation = Object.values(allocations).reduce((sum, val) => sum + val, 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="dialog-custom-strategy">
        <DialogHeader>
          <DialogTitle>Custom Payment Strategy</DialogTitle>
          <DialogDescription>
            Adjust how you want to allocate extra payments across your debts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Extra Payment Amount</Label>
            <div className="flex items-center gap-3">
              <span className="text-sm font-mono min-w-[80px]">${extraPayment.toLocaleString()}</span>
              <Slider
                value={[extraPayment]}
                onValueChange={(values) => setExtraPayment(values[0])}
                min={0}
                max={1000000}
                step={100}
                className="flex-1"
                data-testid="slider-extra-payment"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Total monthly: ${(totalMinimumPayment + extraPayment).toLocaleString()} 
              (${totalMinimumPayment.toLocaleString()} minimum + ${extraPayment.toLocaleString()} extra)
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Payment Allocation</Label>
              <span className={`text-xs font-medium ${totalAllocation === 100 ? 'text-success' : 'text-warning'}`}>
                {totalAllocation}% allocated
              </span>
            </div>

            {debts.map((debt) => {
              const allocation = allocations[debt.id] || 0;
              const extraForThisDebt = (extraPayment * allocation) / 100;
              
              return (
                <Card key={debt.id} className="p-3" data-testid={`allocation-${debt.id}`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{debt.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {debt.interestRate.toFixed(2)}% APR • ${debt.currentBalance.toLocaleString()} balance
                        </p>
                      </div>
                      <div className="text-right ml-2">
                        <p className="text-sm font-mono font-semibold">
                          ${(debt.minimumPayment + extraForThisDebt).toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          +${extraForThisDebt.toFixed(0)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium w-12">{allocation}%</span>
                      <Slider
                        value={[allocation]}
                        onValueChange={(values) => handleAllocationChange(debt.id, values[0])}
                        min={0}
                        max={100}
                        step={5}
                        className="flex-1"
                        data-testid={`slider-allocation-${debt.id}`}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="p-4 bg-primary/5 border-primary/20">
            <h3 className="font-semibold mb-3 text-sm">Projected Results</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="w-4 h-4" />
                  <span>Total Interest</span>
                </div>
                <span className="font-mono font-semibold" data-testid="text-projected-interest">
                  ${results.totalInterest.toLocaleString()}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>Payoff Date</span>
                </div>
                <span className="font-medium" data-testid="text-projected-date">
                  {results.payoffDate}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <TrendingDown className="w-4 h-4" />
                  <span>Time to Payoff</span>
                </div>
                <span className="font-medium" data-testid="text-projected-months">
                  {results.monthsToPayoff} months
                </span>
              </div>
            </div>
          </Card>

          {totalAllocation !== 100 && (
            <div className="bg-warning/10 border border-warning/20 rounded-md p-3">
              <p className="text-xs text-warning-foreground">
                <span className="font-semibold">Note:</span> Total allocation should equal 100% for accurate calculations
              </p>
            </div>
          )}

          <Button
            onClick={onClose}
            className="w-full"
            data-testid="button-close-custom"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
