import { useMemo } from "react";

interface GainsData {
  stcg: { profits: number; losses: number };
  ltcg: { profits: number; losses: number };
}

interface CapitalGainsCardProps {
  title: string;
  variant: "dark" | "blue";
  gains: GainsData;
  savings?: number;
}

function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 100) return `₹${abs.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  return `₹${abs.toFixed(2)}`;
}

export function CapitalGainsCard({ title, variant, gains, savings }: CapitalGainsCardProps) {
  const { stcgNet, ltcgNet, realised } = useMemo(() => {
    const sNet = gains.stcg.profits - gains.stcg.losses;
    const lNet = gains.ltcg.profits - gains.ltcg.losses;
    return { stcgNet: sNet, ltcgNet: lNet, realised: sNet + lNet };
  }, [gains]);

  const isDark = variant === "dark";

  return (
    <div
      className={`rounded-xl p-5 sm:p-6 flex-1 min-w-0 border-2 ${
        isDark
          ? "bg-gains-dark text-gains-dark-foreground border-[oklch(0.4_0.15_250)] shadow-[0_0_20px_oklch(0.4_0.15_250/30%)]"
          : "bg-gains-blue text-gains-blue-foreground border-[oklch(0.5_0.2_250)] shadow-[0_0_25px_oklch(0.5_0.2_250/40%)]"
      }`}
    >
      <h3 className="text-base sm:text-lg font-semibold mb-4">{title}</h3>

      <div className="space-y-3">
        <Row label="Short-term" sublabel="" />
        <div className="grid grid-cols-3 gap-2 text-sm">
          <Cell label="Profits" value={gains.stcg.profits} positive />
          <Cell label="Losses" value={gains.stcg.losses} positive={false} />
          <Cell label="Net Capital Gains" value={stcgNet} net />
        </div>

        <Row label="Long-term" sublabel="" />
        <div className="grid grid-cols-3 gap-2 text-sm">
          <Cell label="Profits" value={gains.ltcg.profits} positive />
          <Cell label="Losses" value={gains.ltcg.losses} positive={false} />
          <Cell label="Net Capital Gains" value={ltcgNet} net />
        </div>

        <div className="border-t border-[oklch(0.5_0.15_250/50%)] pt-3 mt-3 flex justify-between items-center">
          <span className="font-medium text-sm text-[oklch(0.8_0.1_250)]">Realised Capital Gains</span>
          <span className="font-bold text-lg text-[oklch(0.9_0.05_250)]">{realised < 0 ? "-" : ""}₹{formatCurrency(realised).slice(1)}</span>
        </div>

        {savings !== undefined && savings > 0 && (
          <div className="mt-3 rounded-lg bg-[oklch(0.65_0.18_145/25%)] border border-[oklch(0.65_0.18_145/50%)] px-3 py-2 text-sm font-medium text-center text-[oklch(0.75_0.15_145)] shadow-[0_0_15px_oklch(0.65_0.18_145/20%)]">
            🎉 You're going to save {formatCurrency(savings)}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label }: { label: string; sublabel: string }) {
  return (
    <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mt-2">
      {label}
    </div>
  );
}

function Cell({ label, value, positive, net }: { label: string; value: number; positive?: boolean; net?: boolean }) {
  const color = net
    ? value >= 0
      ? "text-profit"
      : "text-loss"
    : positive
      ? "text-profit"
      : "text-loss";

  return (
    <div>
      <div className="opacity-60 text-xs mb-0.5">{label}</div>
      <div className={`font-semibold ${net ? color : ""}`}>
        {value < 0 ? "-" : ""}₹{formatCurrency(value).slice(1)}
      </div>
    </div>
  );
}
