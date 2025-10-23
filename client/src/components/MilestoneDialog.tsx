import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Award, TrendingUp, Zap, Trophy } from "lucide-react";
import { type Milestone } from "@/lib/milestones";

interface MilestoneDialogProps {
  open: boolean;
  onClose: () => void;
  milestone: Milestone | null;
  debtName: string;
}

const getMilestoneIcon = (percentage: number) => {
  switch (percentage) {
    case 25:
      return <TrendingUp className="w-16 h-16 text-primary" />;
    case 50:
      return <Zap className="w-16 h-16 text-primary" />;
    case 75:
      return <Award className="w-16 h-16 text-primary" />;
    case 100:
      return <Trophy className="w-16 h-16 text-primary" />;
    default:
      return <Award className="w-16 h-16 text-primary" />;
  }
};

export default function MilestoneDialog({
  open,
  onClose,
  milestone,
  debtName,
}: MilestoneDialogProps) {
  if (!milestone) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md text-center" data-testid="dialog-milestone">
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
              {getMilestoneIcon(milestone.percentage)}
            </div>
          </div>
          <DialogTitle className="text-2xl">{milestone.title}</DialogTitle>
          <DialogDescription className="text-base pt-2">
            <span className="font-semibold">{debtName}</span>
            <br />
            {milestone.message}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <Button onClick={onClose} className="w-full" data-testid="button-close-milestone">
            Keep Going!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
