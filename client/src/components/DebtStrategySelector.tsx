import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Debt, DebtStrategy } from "./DebtCard";
import { Settings2, DollarSign, ChevronDown, ChevronUp, Calendar, TrendingDown } from "lucide-react";

interface DebtStrategySelectorProps {
  debt: Debt;
  onStrategyChange: (debtId: string, strategy: DebtStrategy, customExtraPayment?: number) => void;
}

interface PaymentProjection {
  numberOfPayments: number;
  totalPaid: number;
  totalInterest: number;
  totalPrincipal: number;
  payoffDate: string;
  monthlyPayment: number;
}

const strategyDescriptions: Record<DebtStrategy, string> = {
  normal: 'Pay minimum only',
  avalanche: 'Prioritize by highest interest',
  snowball: 'Prioritize by lowest balance',
  custom: 'Set your own extra payment',
};

export default function DebtStrategySelector({ debt, onStrategyChange }: DebtStrategySelectorProps) {
  const [selectedStrategy, setSelectedStrategy] = useState<DebtStrategy>(debt.strategy || 'normal');
  const [customAmount, setCustomAmount] = useState(debt.customExtraPayment || 0);
  const [showCustomInput, setShowCustomInput] = useState(debt.strategy === 'custom');
  const [showProjection, setShowProjection] = useState(false);
  const [projection, setProjection] = useState<PaymentProjection | null>(null);

  const calculateProjection = (strategy: DebtStrategy, extraAmount: number = 0): PaymentProjection => {
    let monthlyPayment = debt.minimumPayment;
    
    if (strategy === 'custom') {
      monthlyPayment += extraAmount;
    } else if (strategy === 'avalanche' || strategy === 'snowball') {
      // For demo, assume $200 extra for these strategies
      monthlyPayment += 200;
    }

    let balance = debt.currentBalance;
    let totalInterest = 0;
    let payments = 0;
    const monthlyRate = debt.interestRate / 100 / 12;
    const maxPayments = 600; // 50 years max

    while (balance > 0 && payments < maxPayments) {
      const interest = balance * monthlyRate;
      const principal = Math.min(monthlyPayment - interest, balance);
      
      if (principal <= 0) {
        // Payment doesn't cover interest - debt growing
        payments = maxPayments;
        totalInterest = 999999;
        break;
      }

      totalInterest += interest;
      balance -= principal;
      payments++;
    }

    const payoffDate = new Date();
    payoffDate.setMonth(payoffDate.getMonth() + payments);

    return {
      numberOfPayments: payments,
      totalPaid: monthlyPayment * payments,
      totalInterest: Math.round(totalInterest),
      totalPrincipal: debt.currentBalance,
      payoffDate: payoffDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      monthlyPayment,
    };
  };

  useEffect(() => {
    const proj = calculateProjection(selectedStrategy, customAmount);
    setProjection(proj);
  }, [selectedStrategy, customAmount, debt]);

  const handleStrategyChange = (strategy: string) => {
    const newStrategy = strategy as DebtStrategy;
    setSelectedStrategy(newStrategy);
    setShowCustomInput(newStrategy === 'custom');
    
    if (newStrategy === 'custom') {
      onStrategyChange(debt.id, newStrategy, customAmount);
    } else {
      onStrategyChange(debt.id, newStrategy);
    }
  };

  const handleCustomAmountChange = (value: string) => {
    const amount = parseFloat(value) || 0;
    setCustomAmount(amount);
    onStrategyChange(debt.id, 'custom', amount);
  };

  const isHighInterest = debt.interestRate > 10;

  return (
    <Card className="p-4" data-testid={`strategy-selector-${debt.id}`}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{debt.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-xs text-muted-foreground">
                ${debt.currentBalance.toLocaleString()} @ {debt.interestRate.toFixed(2)}%
              </p>
              {isHighInterest && (
                <Badge variant="destructive" className="text-xs">
                  High Interest
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs">Payment Strategy</Label>
          <Select value={selectedStrategy} onValueChange={handleStrategyChange}>
            <SelectTrigger data-testid={`select-strategy-${debt.id}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">
                <div className="flex flex-col items-start">
                  <span className="font-medium">Normal</span>
                  <span className="text-xs text-muted-foreground">Pay minimum only</span>
                </div>
              </SelectItem>
              <SelectItem value="avalanche">
                <div className="flex flex-col items-start">
                  <span className="font-medium">Avalanche</span>
                  <span className="text-xs text-muted-foreground">Prioritize by highest interest</span>
                </div>
              </SelectItem>
              <SelectItem value="snowball">
                <div className="flex flex-col items-start">
                  <span className="font-medium">Snowball</span>
                  <span className="text-xs text-muted-foreground">Prioritize by lowest balance</span>
                </div>
              </SelectItem>
              <SelectItem value="custom">
                <div className="flex flex-col items-start">
                  <span className="font-medium">Custom</span>
                  <span className="text-xs text-muted-foreground">Set your own extra payment</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {showCustomInput && (
          <div className="space-y-2 pt-2 border-t">
            <Label className="text-xs">Extra Monthly Payment</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                type="number"
                placeholder="0"
                value={customAmount || ''}
                onChange={(e) => handleCustomAmountChange(e.target.value)}
                className="pl-6"
                data-testid={`input-custom-amount-${debt.id}`}
              />
            </div>
          </div>
        )}

        {projection && (
          <Collapsible open={showProjection} onOpenChange={setShowProjection}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                data-testid={`button-toggle-projection-${debt.id}`}
              >
                {showProjection ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-2" />
                    Hide Projection
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-2" />
                    View Payment Projection
                  </>
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3">
              <div className="bg-muted/50 rounded-md p-3 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-semibold">Payment Plan</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Monthly Payment</span>
                      <span className="font-mono font-semibold" data-testid={`text-monthly-payment-${debt.id}`}>
                        ${projection.monthlyPayment.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Number of Payments</span>
                      <span className="font-medium" data-testid={`text-num-payments-${debt.id}`}>
                        {projection.numberOfPayments} payments
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Payoff Date</span>
                      <span className="font-medium" data-testid={`text-proj-payoff-date-${debt.id}`}>
                        {projection.payoffDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-3">
                  <p className="text-xs text-muted-foreground mb-2 font-semibold">Total Cost</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Principal</span>
                      <span className="font-mono text-success" data-testid={`text-total-principal-${debt.id}`}>
                        ${projection.totalPrincipal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Interest</span>
                      <span className="font-mono text-warning" data-testid={`text-total-interest-${debt.id}`}>
                        ${projection.totalInterest.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold border-t pt-2">
                      <span>Total Paid</span>
                      <span className="font-mono" data-testid={`text-total-paid-${debt.id}`}>
                        ${Math.round(projection.totalPaid).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded p-2">
                  <p className="text-xs">
                    {projection.numberOfPayments >= 600 ? (
                      <span className="text-destructive font-semibold">
                        ⚠️ Payment too low to cover interest - debt will grow
                      </span>
                    ) : (
                      <>
                        You'll pay this debt off in{' '}
                        <span className="font-semibold">{projection.numberOfPayments} months</span>,
                        paying a total of{' '}
                        <span className="font-semibold">${projection.totalInterest.toLocaleString()}</span> in interest.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </Card>
  );
}
