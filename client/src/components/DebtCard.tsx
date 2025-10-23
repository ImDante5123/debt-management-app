import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DollarSign, Percent, Calendar, TrendingDown, MoreVertical, TrendingUp, Users } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type DebtStrategy = 'normal' | 'avalanche' | 'snowball' | 'custom';

export interface Debt {
  id: string;
  name: string;
  originalAmount: number;
  currentBalance: number;
  interestRate: number;
  minimumPayment: number;
  strategy?: DebtStrategy;
  customExtraPayment?: number;
}

interface DebtCardProps {
  debt: Debt;
  onLogPayment?: (debt: Debt) => void;
  onEdit?: (debt: Debt) => void;
  onDelete?: (debtId: string) => void;
  onShare?: (debt: Debt) => void;
  isShared?: boolean;
}

const strategyLabels: Record<DebtStrategy, string> = {
  normal: 'Normal',
  avalanche: 'Avalanche',
  snowball: 'Snowball',
  custom: 'Custom',
};

export default function DebtCard({ debt, onLogPayment, onEdit, onDelete, onShare, isShared }: DebtCardProps) {
  const progress = ((debt.originalAmount - debt.currentBalance) / debt.originalAmount) * 100;
  const isHighInterest = debt.interestRate > 10;

  return (
    <Card className="p-4" data-testid={`card-debt-${debt.id}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg truncate" data-testid={`text-debt-name-${debt.id}`}>
            {debt.name}
          </h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge
              variant={isHighInterest ? "destructive" : "secondary"}
              className="text-xs"
              data-testid={`badge-interest-${debt.id}`}
            >
              <Percent className="w-3 h-3 mr-1" />
              {debt.interestRate.toFixed(2)}%
            </Badge>
            {debt.strategy && (
              <Badge variant="outline" className="text-xs" data-testid={`badge-strategy-${debt.id}`}>
                <TrendingUp className="w-3 h-3 mr-1" />
                {strategyLabels[debt.strategy]}
              </Badge>
            )}
            {isShared && (
              <Badge variant="outline" className="text-xs" data-testid={`badge-shared-${debt.id}`}>
                <Users className="w-3 h-3 mr-1" />
                Shared
              </Badge>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" data-testid={`button-menu-${debt.id}`}>
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onShare && (
              <DropdownMenuItem onClick={() => onShare(debt)} data-testid={`button-share-${debt.id}`}>
                <Users className="w-4 h-4 mr-2" />
                Share Debt
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => onEdit?.(debt)} data-testid={`button-edit-${debt.id}`}>
              Edit Debt
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete?.(debt.id)}
              className="text-destructive"
              data-testid={`button-delete-${debt.id}`}
            >
              Delete Debt
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Current Balance</p>
          <p className="font-mono text-xl font-bold" data-testid={`text-balance-${debt.id}`}>
            ${debt.currentBalance.toLocaleString()}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Min. Payment</p>
          <p className="font-mono text-xl font-bold" data-testid={`text-minimum-${debt.id}`}>
            ${debt.minimumPayment.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Payoff Progress</span>
          <span className="font-medium" data-testid={`text-progress-${debt.id}`}>{progress.toFixed(1)}%</span>
        </div>
        <Progress value={progress} className="h-2" data-testid={`progress-${debt.id}`} />
      </div>

      <Button
        onClick={() => onLogPayment?.(debt)}
        className="w-full"
        size="default"
        data-testid={`button-log-payment-${debt.id}`}
      >
        <DollarSign className="w-4 h-4 mr-2" />
        Log Payment
      </Button>
    </Card>
  );
}
