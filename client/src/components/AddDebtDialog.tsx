import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import type { Debt } from "./DebtCard";

interface AddDebtDialogProps {
  onAdd?: (debt: Omit<Debt, "id">) => void;
  editDebt?: Debt | null;
  onUpdate?: (debt: Debt) => void;
  trigger?: React.ReactNode;
}

export default function AddDebtDialog({ onAdd, editDebt, onUpdate, trigger }: AddDebtDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: editDebt?.name || "",
    originalAmount: editDebt?.originalAmount?.toString() || "",
    currentBalance: editDebt?.currentBalance?.toString() || "",
    interestRate: editDebt?.interestRate?.toString() || "",
    minimumPayment: editDebt?.minimumPayment?.toString() || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const debtData = {
      name: formData.name,
      originalAmount: parseFloat(formData.originalAmount) || 0,
      currentBalance: parseFloat(formData.currentBalance) || 0,
      interestRate: parseFloat(formData.interestRate) || 0,
      minimumPayment: parseFloat(formData.minimumPayment) || 0,
    };

    if (editDebt && onUpdate) {
      onUpdate({ ...debtData, id: editDebt.id });
    } else if (onAdd) {
      onAdd(debtData);
    }

    setOpen(false);
    setFormData({
      name: "",
      originalAmount: "",
      currentBalance: "",
      interestRate: "",
      minimumPayment: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="default" data-testid="button-add-debt">
            <Plus className="w-4 h-4 mr-2" />
            Add Debt
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md" data-testid="dialog-add-debt">
        <DialogHeader>
          <DialogTitle>{editDebt ? "Edit Debt" : "Add New Debt"}</DialogTitle>
          <DialogDescription>
            {editDebt ? "Update the details of your debt." : "Enter the details of your debt to start tracking it."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Debt Name</Label>
            <Input
              id="name"
              placeholder="e.g., Credit Card - Chase"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              data-testid="input-debt-name"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="originalAmount">Original Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="originalAmount"
                  type="number"
                  step="0.01"
                  placeholder="5000"
                  className="pl-6"
                  value={formData.originalAmount}
                  onChange={(e) => setFormData({ ...formData, originalAmount: e.target.value })}
                  required
                  data-testid="input-original-amount"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentBalance">Current Balance</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="currentBalance"
                  type="number"
                  step="0.01"
                  placeholder="3250"
                  className="pl-6"
                  value={formData.currentBalance}
                  onChange={(e) => setFormData({ ...formData, currentBalance: e.target.value })}
                  required
                  data-testid="input-current-balance"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="interestRate">Interest Rate</Label>
              <div className="relative">
                <Input
                  id="interestRate"
                  type="number"
                  step="0.01"
                  placeholder="18.99"
                  className="pr-6"
                  value={formData.interestRate}
                  onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                  required
                  data-testid="input-interest-rate"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="minimumPayment">Min. Payment</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="minimumPayment"
                  type="number"
                  step="0.01"
                  placeholder="125"
                  className="pl-6"
                  value={formData.minimumPayment}
                  onChange={(e) => setFormData({ ...formData, minimumPayment: e.target.value })}
                  required
                  data-testid="input-minimum-payment"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" data-testid="button-save-debt">
              {editDebt ? "Update" : "Add"} Debt
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
