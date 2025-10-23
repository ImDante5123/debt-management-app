import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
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
import { UserPlus } from "lucide-react";

interface JoinDebtDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function JoinDebtDialog({
  open,
  onOpenChange,
}: JoinDebtDialogProps) {
  const { toast } = useToast();
  const [code, setCode] = useState("");

  // Accept invite mutation
  const acceptInviteMutation = useMutation({
    mutationFn: async (inviteCode: string) => {
      return await apiRequest("POST", "/api/invites/accept", { code: inviteCode });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts"] });
      toast({
        title: "Success",
        description: "You now have access to the shared debt.",
      });
      setCode("");
      onOpenChange(false);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Invalid Code",
        description: "The invite code is invalid or has expired. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast({
        title: "Error",
        description: "Please enter an invite code.",
        variant: "destructive",
      });
      return;
    }

    acceptInviteMutation.mutate(code.trim().toUpperCase());
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Convert to uppercase and limit to 6 characters
    const value = e.target.value.toUpperCase().slice(0, 6);
    setCode(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-join-debt">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Join Shared Debt
          </DialogTitle>
          <DialogDescription>
            Enter the 6-character invite code to access a shared debt.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="invite-code">Invite Code</Label>
            <Input
              id="invite-code"
              type="text"
              value={code}
              onChange={handleCodeChange}
              placeholder="AB3K9M"
              maxLength={6}
              className="font-mono text-lg text-center uppercase"
              data-testid="input-invite-code"
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground">
              Ask the debt owner for their invite code.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-testid="button-cancel-join"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!code.trim() || acceptInviteMutation.isPending}
              className="flex-1"
              data-testid="button-submit-join"
            >
              {acceptInviteMutation.isPending ? "Joining..." : "Join Debt"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
