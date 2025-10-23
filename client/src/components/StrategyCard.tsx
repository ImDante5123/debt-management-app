import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, TrendingDown, CheckCircle2 } from "lucide-react";

export interface PayoffStrategy {
  name: string;
  description: string;
  totalInterest: number;
  payoffDate: string;
  monthsToPayoff: number;
  isRecommended?: boolean;
}

interface StrategyCardProps {
  strategy: PayoffStrategy;
}

export default function StrategyCard({ strategy }: StrategyCardProps) {
  return (
    <Card className="p-4 min-w-[280px]" data-testid={`card-strategy-${strategy.name.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg" data-testid="text-strategy-name">
              {strategy.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">{strategy.description}</p>
          </div>
          {strategy.isRecommended && (
            <Badge variant="default" className="flex-shrink-0" data-testid="badge-recommended">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Best
            </Badge>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <DollarSign className="w-4 h-4" />
              <span>Total Interest</span>
            </div>
            <span className="font-mono font-semibold" data-testid="text-total-interest">
              ${strategy.totalInterest.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Payoff Date</span>
            </div>
            <span className="font-medium" data-testid="text-payoff-date">
              {strategy.payoffDate}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingDown className="w-4 h-4" />
              <span>Time to Payoff</span>
            </div>
            <span className="font-medium" data-testid="text-months-to-payoff">
              {strategy.monthsToPayoff} months
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
