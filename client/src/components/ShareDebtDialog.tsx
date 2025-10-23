import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { Users, Copy, Check, X } from "lucide-react";

interface SharedUser {
  id: string;
  userId: string;
  debtId: string;
  role: string;
  createdAt: string;
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

interface Invite {
  id: string;
  code: string;
  debtId: string;
  createdBy: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

interface ShareDebtDialogProps {
  debtId: string;
  debtName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ShareDebtDialog({
  debtId,
  debtName,
  open,
  onOpenChange,
}: ShareDebtDialogProps) {
  const { toast } = useToast();
  const [copiedCode, setCopiedCode] = useState(false);

  // Fetch existing active invites
  const { data: activeInvites, isLoading: loadingInvites } = useQuery<Invite[]>({
    queryKey: ["/api/debts", debtId, "invites"],
    enabled: open && !!debtId,
  });

  // Use the most recent active invite if available
  const inviteCode = activeInvites && activeInvites.length > 0 ? activeInvites[0].code : null;

  // Fetch shared users (always refetch when dialog opens to get latest data)
  const { data: sharedUsers, isLoading: loadingShared, error: sharedUsersError } = useQuery<SharedUser[]>({
    queryKey: ["/api/debts", debtId, "shared"],
    enabled: open && !!debtId,
    refetchOnMount: true,
  });

  // Log any errors for debugging
  if (sharedUsersError) {
    console.error("Error fetching shared users:", sharedUsersError);
  }

  // Generate invite code mutation
  const generateCodeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/debts/${debtId}/share`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts", debtId, "invites"] });
      toast({
        title: "Invite Code Generated",
        description: "Share this code with someone to give them access.",
      });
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
        title: "Error",
        description: "Failed to generate invite code. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Remove shared access mutation
  const removeAccessMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("DELETE", `/api/debts/${debtId}/shared/${userId}`, null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/debts", debtId, "shared"] });
      toast({
        title: "Access Removed",
        description: "User can no longer access this debt.",
      });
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
        title: "Error",
        description: "Failed to remove access. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCopyCode = () => {
    if (inviteCode) {
      navigator.clipboard.writeText(inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
      toast({
        title: "Code Copied",
        description: "Invite code copied to clipboard.",
      });
    }
  };

  const handleGenerateCode = () => {
    generateCodeMutation.mutate();
  };

  const handleRemoveAccess = (userId: string) => {
    removeAccessMutation.mutate(userId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-share-debt">
        <DialogHeader>
          <DialogTitle>Share "{debtName}"</DialogTitle>
          <DialogDescription>
            Generate an invite code to share this debt with another person.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Invite Code Section */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Invite Code</h3>
            {loadingInvites ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : !inviteCode ? (
              <Button
                onClick={handleGenerateCode}
                disabled={generateCodeMutation.isPending}
                className="w-full"
                data-testid="button-generate-code"
              >
                {generateCodeMutation.isPending ? "Generating..." : "Generate Invite Code"}
              </Button>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <div className="flex-1 p-3 bg-muted rounded-md font-mono text-lg font-bold text-center" data-testid="text-invite-code">
                    {inviteCode}
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleCopyCode}
                    data-testid="button-copy-code"
                  >
                    {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Code expires in 7 days. Share it with someone you trust.
                </p>
              </>
            )}
          </div>

          {/* Shared Users Section */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Shared With
            </h3>
            {loadingShared ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : sharedUsers && sharedUsers.length > 0 ? (
              <div className="space-y-2">
                {sharedUsers.map((shared) => (
                  <div
                    key={shared.id}
                    className="flex items-center justify-between p-3 bg-muted rounded-md"
                    data-testid={`shared-user-${shared.userId}`}
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {shared.user.firstName || shared.user.lastName
                          ? `${shared.user.firstName || ''} ${shared.user.lastName || ''}`.trim()
                          : 'User'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {shared.user.email}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleRemoveAccess(shared.userId)}
                      disabled={removeAccessMutation.isPending}
                      data-testid={`button-remove-${shared.userId}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No one has access yet. Generate a code to share this debt.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
