import { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

export function QrScanButton({
  onDetected,
}: {
  onDetected: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => setOpen(true)}
      >
        <Camera className="h-4 w-4" />
        {t("qr.scanBtn")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("qr.dialogTitle")}</DialogTitle>
            <DialogDescription>
              {t("qr.dialogDesc")}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border border-border">
            {open && (
              <Scanner
                onScan={(codes) => {
                  const raw = codes?.[0]?.rawValue;
                  if (!raw) return;
                  // Support "ethereum:0x..." or plain 0x address
                  const match = raw.match(/0x[a-fA-F0-9]{40}/);
                  onDetected(match ? match[0] : raw);
                  setOpen(false);
                }}
                onError={() => {}}
                constraints={{ facingMode: "environment" }}
                styles={{ container: { width: "100%" } }}
              />
            )}
          </div>
          <Button variant="ghost" onClick={() => setOpen(false)} className="gap-1">
            <X className="h-4 w-4" /> {t("qr.cancel")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
