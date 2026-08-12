import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bolt, Check, Copy, Globe2, ShieldCheck, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { WalletButton } from "@/components/WalletButton";
import { SavingsWidget } from "@/components/SavingsWidget";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  component: Landing,
});


function Landing() {
  const { t } = useI18n();
  return (
    <div className="dark min-h-screen bg-background text-foreground">
      {/* Announcement bar */}
      <div className="border-b border-border/60 bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-5 py-2 text-center text-[11px] font-medium text-muted-foreground">
          <span className="hidden sm:inline">
            {t("announce.long")}
          </span>
          <span className="sm:hidden">{t("announce.short")}</span>
          <a
            href="https://dev.flare.network/"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[11px] uppercase tracking-wider text-primary hover:underline"
          >
            Docs →
          </a>
        </div>
      </div>

      {/* Nav */}
      <header className="border-b border-border/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-[15px] font-semibold tracking-tight">
              Remesa Directa
            </span>
          </Link>
          <nav className="hidden items-center gap-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:flex">
            <a href="#producto" className="text-foreground/90 hover:text-primary">{t("nav.home")}</a>
            <a href="#como-funciona" className="hover:text-foreground">{t("nav.how")}</a>
            <a href="#colectivas" className="hover:text-foreground">{t("nav.collectives")}</a>
            <Link to="/app" className="hover:text-foreground">{t("nav.dashboard")}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <Link
              to="/app"
              className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground sm:inline"
            >
              {t("nav.openApp")}
            </Link>
            <div className="hidden sm:block">
              <WalletButton />
            </div>
            <Link
              to="/app"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground transition hover:border-primary/60 hover:text-primary"
            >
              {t("cta.getStarted")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="producto" className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 grid-bg grid-bg-fade opacity-70" />
        <div
          className="pointer-events-none absolute -left-40 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 60%)" }}
        />
        <div
          className="pointer-events-none absolute -right-32 top-0 h-[500px] w-[500px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 60%)" }}
        />

        <div className="relative mx-auto grid max-w-7xl gap-16 px-5 py-16 sm:py-24 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
          <div>
            {/* meta row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <span className="flex items-center gap-2 text-success">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                </span>
                Coston2_live
              </span>
              <span className="opacity-40">·</span>
              <span>{t("hero.network")} <span className="text-foreground">Flare 114</span></span>
              <span className="opacity-40">·</span>
              <span className="flex items-center gap-1.5">
                FXRP <Check className="h-3 w-3 text-success" />
              </span>
              <span className="opacity-40">·</span>
              <span>{t("hero.rate")} <span className="text-foreground">{t("hero.rateArs")}</span></span>
            </div>

            <h1 className="mt-8 text-[52px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[68px] lg:text-[84px]">
              {t("hero.h1.a")}
              <br />
              <span className="text-muted-foreground">{t("hero.h1.for")}</span>{" "}
              <span className="font-serif text-[64px] italic leading-none text-primary sm:text-[88px] lg:text-[108px]">
                {t("hero.h1.country")}
              </span>
            </h1>

            <p className="mt-6 font-serif text-2xl italic text-muted-foreground sm:text-[28px]">
              {t("hero.sub")}
            </p>

            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
              {t("hero.body.1")}
              <span className="text-foreground">{t("hero.body.fxrp")}</span>
              {t("hero.body.2")}
              <span className="font-serif italic text-foreground">{t("hero.body.verify")}</span>
              {t("hero.body.3")}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/app"
                className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-primary-foreground shadow-[0_0_0_1px_var(--primary),0_10px_30px_-10px_var(--primary)] transition hover:bg-primary/90"
              >
                {t("cta.getStartedPlain")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <TerminalPill />
            </div>

            {/* Stats */}
            <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-border/60 pt-8 sm:grid-cols-4">
              <Stat value="< 5 s" label={t("stat.confirm")} />
              <Stat value="0%" label={t("stat.fee")} />
              <Stat value="24/7" label={t("stat.hours")} />
              <Stat value="100%" label={t("stat.custody")} />
            </dl>
          </div>

          <HeroCard />
        </div>
      </section>

      {/* Payment flow */}
      <section id="como-funciona" className="border-b border-border/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              {t("how.eyebrow")}
            </p>
            <h2 className="mt-4 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              {t("how.title.a")}
              <span className="font-serif italic text-primary">{t("how.title.recipient")}</span>{t("how.title.b")}
            </h2>
            <p className="mt-4 max-w-xl text-[15px] text-muted-foreground">
              {t("how.sub")}
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-5">
            {[
              { step: "01", title: t("how.s1.title"), body: t("how.s1.body") },
              { step: "02", title: t("how.s2.title"), body: t("how.s2.body") },
              { step: "03", title: t("how.s3.title"), body: t("how.s3.body") },
              { step: "04", title: t("how.s4.title"), body: t("how.s4.body") },
              { step: "05", title: t("how.s5.title"), body: t("how.s5.body") },
            ].map((s) => (
              <div
                key={s.step}
                className="group rounded-lg border border-border/60 bg-card p-5 transition hover:border-primary/60"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                  {t("how.stepLabel")} {s.step} / 05
                </p>
                <h3 className="mt-4 text-lg font-semibold text-foreground group-hover:text-primary">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>

          {/* Terminal log */}
          <div className="mt-10 overflow-hidden rounded-lg border border-border/60 bg-card">
            <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <span>Remittance_log · Coston2_mainnet</span>
              <span className="text-primary">{t("how.replay")}</span>
            </div>
            <div className="space-y-1.5 p-4 font-mono text-[12.5px] leading-relaxed">
              <LogRow t="18:22:41.001" tag={t("log.sender")} tagCls="text-primary">
                {t("log.sendCall")}
              </LogRow>
              <LogRow t="18:22:41.298" tag="FXRP" tagCls="text-accent">
                {t("log.approve")}
              </LogRow>
              <LogRow t="18:22:42.541" tag={t("log.contract")} tagCls="text-primary">
                {t("log.mempool")}
              </LogRow>
              <LogRow t="18:22:43.012" tag="COSTON2" tagCls="text-accent">
                {t("log.mined")}
              </LogRow>
              <LogRow t="18:22:43.156" tag={t("log.backend")} tagCls="text-primary">
                {t("log.receipt")}
              </LogRow>
              <LogRow t="18:22:43.245" tag={t("log.recipient")} tagCls="text-success">
                {t("log.balance")}
              </LogRow>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-border/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
              {t("feat.eyebrow")}
            </p>
            <h2 className="mt-4 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              {t("feat.title.a")}
              <span className="font-serif italic text-muted-foreground">{t("feat.title.b")}</span>
            </h2>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            <Feature
              icon={<Bolt className="h-5 w-5" />}
              title={t("feat.f1.title")}
              body={t("feat.f1.body")}
            />
            <Feature
              icon={<ShieldCheck className="h-5 w-5" />}
              title={t("feat.f2.title")}
              body={t("feat.f2.body")}
            />
            <Feature
              icon={<Globe2 className="h-5 w-5" />}
              title={t("feat.f3.title")}
              body={t("feat.f3.body")}
            />
          </div>
        </div>
      </section>

      {/* Colectivas */}
      <section id="colectivas" className="border-b border-border/60">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 sm:py-28 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
              {t("col.eyebrow")}
            </p>
            <h2 className="mt-4 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
              {t("col.title.a")}
              <span className="font-serif italic text-accent">{t("col.title.contribute")}</span>{t("col.title.b")}
            </h2>
            <p className="mt-5 max-w-lg text-[15px] text-muted-foreground">
              {t("col.body")}
            </p>
            <div className="mt-8">
              <Link
                to="/app"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-accent/50 bg-accent/10 px-5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent transition hover:bg-accent/20"
              >
                <Users className="h-3.5 w-3.5" />
                {t("col.cta")}
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-border/60 bg-card p-6">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <span>Pool_active · 0xA1…9c2</span>
              <span className="text-success">78% ✓</span>
            </div>
            <p className="mt-4 text-xl font-semibold">{t("col.demoTitle")}</p>
            <p className="mt-1 font-mono text-[12px] text-muted-foreground">
              {t("col.demoMeta")}
            </p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-gradient-to-r from-primary via-primary to-accent" style={{ width: "78%" }} />
            </div>
            <div className="mt-5 space-y-2 font-mono text-[12px] text-muted-foreground">
              <PoolTx addr="0x7A2b…3F21" amount="+250 FXRP" />
              <PoolTx addr="0x91c4…0abc" amount="+150 FXRP" />
              <PoolTx addr="0x22ef…88b1" amount="+180 FXRP" />
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Remesa Directa</p>
          <p>{t("footer.chain")}</p>
        </div>
      </footer>
    </div>
  );
}

function Logo() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </span>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="num text-3xl font-bold sm:text-4xl">{value}</dt>
      <dd className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </dd>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card p-6 transition hover:border-primary/60">
      <div className="flex h-10 w-10 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function TerminalPill() {
  const [copied, setCopied] = useState(false);
  const { t } = useI18n();
  const cmd = "npx create-remesa-directa";
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(cmd);
        setCopied(true);
        toast.success(t("term.copied"));
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex h-12 items-center gap-3 rounded-md border border-border bg-card px-4 font-mono text-[12.5px] text-muted-foreground transition hover:border-primary/60"
    >
      <span className="text-primary">$</span>
      <span className="text-foreground">{cmd}</span>
      {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function LogRow({ t, tag, tagCls, children }: { t: string; tag: string; tagCls: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="shrink-0 text-muted-foreground/70">{t}</span>
      <span className={`shrink-0 font-bold ${tagCls}`}>{tag}</span>
      <span className="truncate text-foreground/80">{children}</span>
    </div>
  );
}

function PoolTx({ addr, amount }: { addr: string; amount: string }) {
  return (
    <div className="flex items-center justify-between border-t border-border/50 pt-2">
      <span>{addr}</span>
      <span className="text-success">{amount}</span>
    </div>
  );
}

function HeroCard() {
  const { t } = useI18n();
  return (
    <div className="relative">
      <div className="rounded-xl border border-border/60 bg-card/80 p-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span>{t("heroCard.label")}</span>
          <span className="flex items-center gap-1.5 text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            World Bank RPW
          </span>
        </div>

        <div className="mt-6 flex items-baseline gap-2">
          <span className="num text-5xl font-bold tracking-tight">500</span>
          <span className="font-serif text-2xl italic text-muted-foreground">FXRP</span>
        </div>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {t("heroCard.sub")}
        </p>

        <div className="mt-5">
          <SavingsWidget amountFxrp={500} compact />
        </div>

        <div className="mt-5 flex items-center justify-between rounded-md border border-dashed border-border/70 bg-background/40 px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span>Flare_Coston2</span>
          <span className="text-primary">Chain 114</span>
        </div>
      </div>
    </div>
  );
}
