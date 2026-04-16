import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useCallback } from "react";
import type { Holding, CapitalGains } from "@/lib/types";
import { fetchHoldings, fetchCapitalGains } from "@/lib/mock-api";
import { CapitalGainsCard } from "@/components/CapitalGainsCard";
import { HoldingsTable } from "@/components/HoldingsTable";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Tax Loss Harvesting - KoinX" },
      { name: "description", content: "Optimize your crypto taxes with tax loss harvesting" },
    ],
  }),
});

function Index() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [capitalGains, setCapitalGains] = useState<CapitalGains | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHoldings(), fetchCapitalGains()])
      .then(([h, cg]) => {
        setHoldings(h);
        setCapitalGains(cg);
      })
      .catch(() => setError("Failed to load data"))
      .finally(() => setLoading(false));
  }, []);

  const afterGains = useMemo(() => {
    if (!capitalGains) return null;
    const base = capitalGains.capitalGains;
    let stcgProfits = base.stcg.profits;
    let stcgLosses = base.stcg.losses;
    let ltcgProfits = base.ltcg.profits;
    let ltcgLosses = base.ltcg.losses;

    selected.forEach((idx) => {
      const h = holdings[idx];
      if (!h) return;
      if (h.stcg.gain >= 0) stcgProfits += h.stcg.gain;
      else stcgLosses += Math.abs(h.stcg.gain);
      if (h.ltcg.gain >= 0) ltcgProfits += h.ltcg.gain;
      else ltcgLosses += Math.abs(h.ltcg.gain);
    });

    return { stcg: { profits: stcgProfits, losses: stcgLosses }, ltcg: { profits: ltcgProfits, losses: ltcgLosses } };
  }, [capitalGains, selected, holdings]);

  const savings = useMemo(() => {
    if (!capitalGains || !afterGains) return 0;
    const pre = capitalGains.capitalGains;
    const preRealised = (pre.stcg.profits - pre.stcg.losses) + (pre.ltcg.profits - pre.ltcg.losses);
    const postRealised = (afterGains.stcg.profits - afterGains.stcg.losses) + (afterGains.ltcg.profits - afterGains.ltcg.losses);
    return preRealised > postRealised ? preRealised - postRealised : 0;
  }, [capitalGains, afterGains]);

  const handleToggle = useCallback((idx: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    setSelected((prev) =>
      prev.size === holdings.length ? new Set() : new Set(holdings.map((_, i) => i))
    );
  }, [holdings]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-destructive font-medium">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-3 text-primary underline text-sm">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const preGains = capitalGains!.capitalGains;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
            K
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-foreground">Tax Loss Harvesting</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <CapitalGainsCard title="Pre Harvesting" variant="dark" gains={preGains} />
          <CapitalGainsCard title="After Harvesting" variant="blue" gains={afterGains!} savings={savings} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-foreground mb-3">Holdings</h2>
          <HoldingsTable
            holdings={holdings}
            selected={selected}
            onToggle={handleToggle}
            onToggleAll={handleToggleAll}
          />
        </div>
      </main>
    </div>
  );
}
