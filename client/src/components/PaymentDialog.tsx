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
import type { Debt } from "./DebtCard";

interface PaymentDialogProps {
  debt: Debt | null;
  open: boolean;
  onClose: () => void;
  onSubmit?: (payment: { debtId: string; amount: number; date: string }) => void;
}

export default function PaymentDialog({ debt, open, onClose, onSubmit }: PaymentDialogProps) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!debt) return;

    onSubmit?.({
      debtId: debt.id,
      amount: parseFloat(amount) || 0,
      date,
    });

    setAmount("");
    setDate(new Date().toISOString().split('T')[0]);
    onClose();
  };

  const setQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  if (!debt) return null;

  const monthlyInterest = (debt.currentBalance * (debt.interestRate / 100 / 12));
  const principal = Math.max(0, parseFloat(amount || "0") - monthlyInterest);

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
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Interest</span>
                <span className="font-mono" data-testid="text-interest-breakdown">
                  ${monthlyInterest.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Principal</span>
                <span className="font-mono" data-testid="text-principal-breakdown">
                  ${principal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold pt-1 border-t">
                <span>New Balance</span>
                <span className="font-mono" data-testid="text-new-balance">
                  ${Math.max(0, debt.currentBalance - principal).toFixed(2)}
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
