import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Debt } from "./DebtCard";

interface PaymentDialogProps {
  debt: Debt | null;
  open: boolean;
  onClose: () => void;
  onSubmit?: (payment: { 
    debtId: string; 
    amount: number; 
    date: string;
    paymentType: 'regular' | 'extra-principal';
  }) => void;
}

export default function PaymentDialog({ debt, open, onClose, onSubmit }: PaymentDialogProps) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentType, setPaymentType] = useState<'regular' | 'extra-principal'>('regular');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!debt) return;

    onSubmit?.({
      debtId: debt.id,
      amount: parseFloat(amount) || 0,
      date,
      paymentType,
    });

    setAmount("");
    setDate(new Date().toISOString().split('T')[0]);
    setPaymentType('regular');
    onClose();
  };

  const setQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  if (!debt) return null;

  const monthlyInterest = (debt.currentBalance * (debt.interestRate / 100 / 12));
  const paymentAmount = parseFloat(amount || "0");
  
  // Calculate based on payment type
  let principal = 0;
  let newBalance = debt.currentBalance;
  
  if (paymentType === 'regular') {
    // Regular payment: amount covers interest first, then principal
    principal = Math.max(0, paymentAmount - monthlyInterest);
    newBalance = Math.max(0, debt.currentBalance - principal);
  } else {
    // Extra principal: full amount goes to principal (interest assumed paid separately)
    principal = paymentAmount;
    newBalance = Math.max(0, debt.currentBalance - paymentAmount);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="dialog-payment">
        <DialogHeader>
          <DialogTitle>Log Payment</DialogTitle>
          <DialogDescription>
            Record a payment for <span className="font-semibold">{debt.name}</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <Label>Payment Type</Label>
            <RadioGroup value={paymentType} onValueChange={(value) => setPaymentType(value as 'regular' | 'extra-principal')}>
              <div className="flex items-start space-x-3 space-y-0">
                <RadioGroupItem value="regular" id="regular" data-testid="radio-regular-payment" />
                <div className="flex-1">
                  <Label htmlFor="regular" className="font-normal cursor-pointer">
                    Regular Payment
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Payment covers interest + principal (standard monthly payment)
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3 space-y-0">
                <RadioGroupItem value="extra-principal" id="extra-principal" data-testid="radio-extra-principal" />
                <div className="flex-1">
                  <Label htmlFor="extra-principal" className="font-normal cursor-pointer">
                    Extra Principal Payment
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Full amount goes directly to principal (reduces balance faster)
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Payment Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                className="pl-6"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                data-testid="input-payment-amount"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQuickAmount(debt.minimumPayment)}
              data-testid="button-quick-minimum"
            >
              Minimum (${debt.minimumPayment})
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQuickAmount(100)}
              data-testid="button-quick-100"
            >
              $100
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQuickAmount(debt.currentBalance)}
              data-testid="button-quick-full"
            >
              Full Balance
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Payment Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              data-testid="input-payment-date"
            />
          </div>

          {amount && parseFloat(amount) > 0 && (
            <div className="bg-muted/50 rounded-md p-3 space-y-1">
              {paymentType === 'regular' ? (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Interest</span>
                    <span className="font-mono text-warning" data-testid="text-interest-breakdown">
                      ${monthlyInterest.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Principal</span>
                    <span className="font-mono text-success" data-testid="text-principal-breakdown">
                      ${principal.toFixed(2)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Extra Principal</span>
                    <span className="font-mono text-success" data-testid="text-principal-breakdown">
                      ${principal.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground pt-1">
                    Monthly interest (${monthlyInterest.toFixed(2)}) assumed paid separately
                  </p>
                </>
              )}
              <div className="flex justify-between text-sm font-semibold pt-1 border-t">
                <span>New Balance</span>
                <span className="font-mono" data-testid="text-new-balance">
                  ${newBalance.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-payment"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" data-testid="button-submit-payment">
              Log Payment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
