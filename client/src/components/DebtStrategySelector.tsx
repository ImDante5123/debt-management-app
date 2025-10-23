import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Debt, DebtStrategy } from "./DebtCard";
import { Settings2, DollarSign } from "lucide-react";

interface DebtStrategySelectorProps {
  debt: Debt;
  onStrategyChange: (debtId: string, strategy: DebtStrategy, customExtraPayment?: number) => void;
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
            <p className="text-xs text-muted-foreground">
              Total payment: ${(debt.minimumPayment + customAmount).toLocaleString()} 
              (${debt.minimumPayment} min + ${customAmount.toLocaleString()} extra)
            </p>
          </div>
        )}

        <div className="bg-muted/50 rounded-md p-2">
          <p className="text-xs text-muted-foreground">
            {strategyDescriptions[selectedStrategy]}
          </p>
        </div>
      </div>
    </Card>
  );
}
