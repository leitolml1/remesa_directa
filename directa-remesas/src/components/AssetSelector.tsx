import { ASSET_LIST, type AssetKey } from "@/lib/contracts";
import { useI18n } from "@/lib/i18n";

/** Selector segmentado FXRP / USDT. Sigue el mismo patron visual que
 *  LanguageToggle para no introducir un lenguaje nuevo de UI. */
export function AssetSelector({
  value,
  onChange,
  className = "",
}: {
  value: AssetKey;
  onChange: (key: AssetKey) => void;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div
      className={`inline-flex items-center overflow-hidden rounded-md border border-border bg-card ${className}`}
      role="group"
      aria-label={t("asset.label")}
    >
      {ASSET_LIST.map((asset, i) => (
        <div key={asset.key} className="flex items-center">
          {i > 0 && <span className="h-4 w-px bg-border" />}
          <button
            type="button"
            onClick={() => onChange(asset.key)}
            aria-pressed={value === asset.key}
            aria-label={`${t("asset.label")}: ${asset.symbol}`}
            className={`px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] transition ${
              value === asset.key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {asset.symbol}
          </button>
        </div>
      ))}
    </div>
  );
}

/** Badge chico con el simbolo del activo, para distinguir filas del historial. */
export function AssetBadge({ symbol }: { symbol: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded border border-border/70 bg-secondary/60 px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
      {symbol}
    </span>
  );
}
