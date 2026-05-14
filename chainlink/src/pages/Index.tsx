import { useState } from "react";
import InfoField from "@/components/InfoField";
import BalanceRow from "@/components/BalanceRow";
import AddressActionRow from "@/components/AddressActionRow";
import PurchaseDialog from "@/components/PurchaseDialog";

const Index = () => {
  const [purchaseOpen, setPurchaseOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background noise-bg flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <span className="text-primary font-bold text-sm">N</span>
            </div>
            <h1 className="text-xl font-display font-bold text-foreground tracking-tight">
              NLT Dashboard
            </h1>
          </div>
          <button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all glow-primary">
            Connect Wallet
          </button>
        </div>

        {/* User Address Card */}
        <div className="bg-card border border-border rounded-2xl p-6 glow-card">
          <InfoField label="Connected Wallet" value="0x79183f11c30B559E57c074624e792bA20Ad84010" copyable />
        </div>

        {/* Balances */}
        <div>
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3 px-1">Balances</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <BalanceRow label="Polygon" amount="1 MATIC" valuation="$ 1" icon="⬡" />
            <BalanceRow label="Ethereum" amount="0.2 ETH" valuation="$ 400" icon="◇" />
            <BalanceRow label="NLT (Polygon)" amount="1000 NLT" valuation="$ 1,000" icon="●" />
            <BalanceRow label="NLT (ETH)" amount="100 NLT" valuation="$ 100" icon="●" />
          </div>
        </div>

        {/* Contract Actions */}
        <div>
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3 px-1">Contracts</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <AddressActionRow
              label="NLT Address (Polygon)"
              address="0x79183f11c30B559E57c074624e792bA20Ad84010"
              onPurchase={() => setPurchaseOpen(true)}
              onExchange={() => {}}
              exchangeLabel="Exchange NLT (ETH)"
            />
            <AddressActionRow
              label="NLT Address (ETH)"
              address="0x79183f11c30B559E57c074624e792bA20Ad84010"
              onPurchase={() => setPurchaseOpen(true)}
              onExchange={() => {}}
              exchangeLabel="Exchange NLT (Polygon)"
            />
          </div>
        </div>

        <p className="text-center text-muted-foreground/50 text-xs pt-2">
          NLT Token Dashboard • All values are for display purposes
        </p>
      </div>

      <PurchaseDialog open={purchaseOpen} onOpenChange={setPurchaseOpen} />
    </div>
  );
};

export default Index;
