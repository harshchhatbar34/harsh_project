import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PurchaseDialog = ({ open, onOpenChange }: PurchaseDialogProps) => {
  const [tokens, setTokens] = useState("");

  const handlePurchase = () => {
    console.log("Purchasing", tokens, "NLT tokens");
    setTokens("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-accent/40 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">Purchase NLT</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="tokens" className="text-muted-foreground text-xs uppercase tracking-wider">
              Number of Tokens
            </Label>
            <Input
              id="tokens"
              type="number"
              placeholder="Enter amount"
              value={tokens}
              onChange={(e) => setTokens(e.target.value)}
              min="1"
              className="bg-input/50 border-border"
            />
          </div>
          <button
            onClick={handlePurchase}
            disabled={!tokens || Number(tokens) <= 0}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-4 py-2.5 text-sm font-semibold transition-all glow-primary"
          >
            Purchase
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PurchaseDialog;
