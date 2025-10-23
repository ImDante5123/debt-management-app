import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Target } from "lucide-react";

interface PortfolioProgressProps {
  totalOriginal: number;
  totalCurrent: number;
}

export default function PortfolioProgress({ totalOriginal, totalCurrent }: PortfolioProgressProps) {
  const totalPaid = totalOriginal - totalCurrent;
  const progress = totalOriginal > 0 ? (totalPaid / totalOriginal) * 100 : 0;
  
  const getMessage = () => {
    if (progress === 0) return "Start your debt-free journey!";
    if (progress < 25) return "Great start! Keep going!";
    if (progress < 50) return "You're making progress!";
    if (progress < 75) return "You're over halfway there!";
    if (progress < 100) return "Almost debt-free! Keep pushing!";
    return "Debt-Free! Congratulations!";
  };

  return (
    <Card className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20" data-testid="card-portfolio-progress">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            {progress === 100 ? (
              <Target className="w-6 h-6 text-primary" />
            ) : (
              <TrendingUp className="w-6 h-6 text-primary" />
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-sm">Overall Progress</h3>
            <span className="font-mono text-lg font-bold text-primary" data-testid="text-portfolio-progress">
              {progress.toFixed(1)}%
            </span>
          </div>
          <Progress value={progress} className="h-3 mb-2" data-testid="progress-portfolio" />
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">{getMessage()}</span>
            <span className="text-muted-foreground">
              ${totalPaid.toLocaleString()} / ${totalOriginal.toLocaleString()} paid
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
