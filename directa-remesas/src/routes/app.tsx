import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useAccount } from "wagmi";
import { ArrowLeft, Send, Users, Wallet } from "lucide-react";

import { WalletButton } from "@/components/WalletButton";
import { SenderView } from "@/components/SenderView";
import { ReceiverView } from "@/components/ReceiverView";
import { PoolsView } from "@/components/PoolsView";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n";

type Tab = "sender" | "receiver" | "pools";



export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Remesa Directa · App" },
      {
        name: "description",
        content:
          "Enviá y recibí remesas en FXRP sobre Flare Network. Cotización ARS en vivo.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppPage,
});

function AppPage() {
  const { isConnected } = useAccount();
  const [tab, setTab] = useState<Tab>("sender");
  const { t } = useI18n();

  const heading =
    tab === "sender"
      ? t("app.heading.sender")
      : tab === "receiver"
      ? t("app.heading.receiver")
      : t("app.heading.pools");
  const subheading =
    tab === "sender"
      ? t("app.sub.sender")
      : tab === "receiver"
      ? t("app.sub.receiver")
      : t("app.sub.pools");

  const showConnectPrompt = !isConnected && tab !== "pools";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70 bg-card/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-bold text-foreground">Remesa Directa</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <WalletButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12">
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as Tab)}
          className="space-y-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {heading}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{subheading}</p>
            </div>
            <TabsList className="grid w-full grid-cols-3 sm:w-auto">
              <TabsTrigger value="sender" className="gap-1.5">
                <Send className="h-4 w-4" />
                {t("app.tab.sender")}
              </TabsTrigger>
              <TabsTrigger value="receiver" className="gap-1.5">
                <Wallet className="h-4 w-4" />
                {t("app.tab.receiver")}
              </TabsTrigger>
              <TabsTrigger value="pools" className="gap-1.5">
                <Users className="h-4 w-4" />
                {t("app.tab.pools")}
              </TabsTrigger>
            </TabsList>
          </div>

          {showConnectPrompt ? (
            <ConnectPrompt />
          ) : (
            <>
              <TabsContent value="sender" className="mt-0">
                <SenderView />
              </TabsContent>
              <TabsContent value="receiver" className="mt-0">
                <ReceiverView />
              </TabsContent>
              <TabsContent value="pools" className="mt-0">
                <PoolsView />
              </TabsContent>
            </>
          )}
        </Tabs>
      </main>
    </div>
  );
}


function ConnectPrompt() {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-border/70 bg-card p-10 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Wallet className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-foreground">
        {t("app.connect.title")}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("app.connect.body.a")}
        <span className="font-medium text-foreground">
          {t("app.connect.body.network")}
        </span>
        {t("app.connect.body.b")}
      </p>
      <div className="mt-6">
        <WalletButton />
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        {t("app.connect.privacy")}
      </p>
    </div>
  );
}
