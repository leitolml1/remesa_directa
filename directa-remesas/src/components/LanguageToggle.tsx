import { useI18n, type Lang } from "@/lib/i18n";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  const Btn = ({ code, label }: { code: Lang; label: string }) => (
    <button
      type="button"
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      aria-label={`${t("lang.label")}: ${label}`}
      className={`px-2 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] transition ${
        lang === code
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div
      className={`inline-flex items-center overflow-hidden rounded-md border border-border bg-card ${className}`}
      role="group"
      aria-label={t("lang.label")}
    >
      <Btn code="en" label="EN" />
      <span className="h-4 w-px bg-border" />
      <Btn code="es" label="ES" />
    </div>
  );
}
