import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Button } from "@/components/ui/button";
import { shortAddress } from "@/lib/format";
import { Wallet, LogOut } from "lucide-react";
import { useI18n } from "@/lib/i18n";



export function WalletButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { t } = useI18n();

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground">
          <span className="h-2 w-2 rounded-full bg-success" />
          <span className="font-mono">{shortAddress(address)}</span>
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => disconnect()}
          className="gap-1.5"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t("wallet.exit")}</span>
        </Button>
      </div>
    );
  }

  const connector = connectors[0];
  return (
    <Button
      onClick={() => connector && connect({ connector })}
      disabled={!connector || isPending}
      className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
    >
      <Wallet className="h-4 w-4" />
      {isPending ? t("wallet.connecting") : t("wallet.connect")}
    </Button>
  );
}
