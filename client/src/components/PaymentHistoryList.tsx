import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { TrendingDown } from "lucide-react";

export interface Payment {
  id: string;
  debtId: string;
  debtName: string;
  amount: number;
  date: string;
  principal: number;
  interest: number;
  balanceAfter: number;
}

interface PaymentHistoryListProps {
  payments: Payment[];
}

export default function PaymentHistoryList({ payments }: PaymentHistoryListProps) {
  if (payments.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-muted mx-auto mb-3 flex items-center justify-center">
            <TrendingDown className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-semibold mb-1">No Payments Yet</h3>
          <p className="text-sm text-muted-foreground">
            Start logging payments to track your progress
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {payments.map((payment) => (
        <Card key={payment.id} className="p-3" data-testid={`payment-${payment.id}`}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate" data-testid={`text-payment-debt-${payment.id}`}>
                {payment.debtName}
              </p>
              <p className="text-xs text-muted-foreground" data-testid={`text-payment-date-${payment.id}`}>
                {format(new Date(payment.date), 'MMM dd, yyyy')}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono font-semibold" data-testid={`text-payment-amount-${payment.id}`}>
                ${payment.amount.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                <span data-testid={`text-payment-principal-${payment.id}`}>
                  ${payment.principal.toFixed(0)} principal
                </span>
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
