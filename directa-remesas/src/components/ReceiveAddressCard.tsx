import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, QrCode } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { shortAddress } from "@/lib/format";

export function ReceiveAddressCard({ address }: { address?: string }) {
  const [copied, setCopied] = useState(false);
  const { t } = useI18n();

  async function copy() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success(t("receive.addressCopied"));
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(t("receive.copyFail"));
    }
  }

  if (!address) return null;

  return (
    <Card className="border-border/70 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <QrCode className="h-5 w-5 text-primary" />
          {t("receive.title")}
        </CardTitle>
        <CardDescription>
          {t("receive.desc")}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <QRCodeSVG
            value={address}
            size={148}
            level="M"
            marginSize={0}
            fgColor="#0b3a3a"
          />
        </div>
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {t("receive.address")}
            </p>
            <p className="mt-1 break-all font-mono text-sm text-foreground">
              {shortAddress(address)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={copy}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" /> {t("receive.copiedBtn")}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> {t("receive.copyBtn")}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
