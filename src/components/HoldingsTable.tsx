import { useState, useMemo } from "react";
import type { Holding } from "@/lib/types";

interface HoldingsTableProps {
  holdings: Holding[];
  selected: Set<number>;
  onToggle: (index: number) => void;
  onToggleAll: () => void;
}

function formatNum(v: number, decimals = 2): string {
  if (Math.abs(v) < 0.01 && v !== 0) return v.toExponential(2);
  return v.toLocaleString("en-IN", { maximumFractionDigits: decimals });
}

function formatCurrency(v: number): string {
  if (Math.abs(v) < 0.01 && v !== 0) return `₹${v.toExponential(2)}`;
  const prefix = v < 0 ? "-₹" : "₹";
  return `${prefix}${Math.abs(v).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

const INITIAL_SHOW = 10;

export function HoldingsTable({ holdings, selected, onToggle, onToggleAll }: HoldingsTableProps) {
  const [showAll, setShowAll] = useState(false);
  const allSelected = selected.size === holdings.length;

  const displayed = useMemo(
    () => (showAll ? holdings : holdings.slice(0, INITIAL_SHOW)),
    [holdings, showAll]
  );

  return (
    <div className="bg-card rounded-xl border-2 border-[oklch(0.3_0.1_250)] shadow-[0_0_30px_oklch(0.2_0.08_250/20%)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="p-3 text-left w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleAll}
                  className="rounded accent-primary w-4 h-4 cursor-pointer"
                />
              </th>
              <th className="p-3 text-left font-semibold text-foreground">Asset</th>
              <th className="p-3 text-left font-semibold text-foreground whitespace-nowrap">
                Holdings<br />
                <span className="text-xs font-normal text-muted-foreground">Avg Buy Price</span>
              </th>
              <th className="p-3 text-left font-semibold text-foreground whitespace-nowrap">Current Price</th>
              <th className="p-3 text-left font-semibold text-foreground whitespace-nowrap">
                Short-Term Gain<br />
                <span className="text-xs font-normal text-muted-foreground">Balance</span>
              </th>
              <th className="p-3 text-left font-semibold text-foreground whitespace-nowrap">
                Long-Term Gain<br />
                <span className="text-xs font-normal text-muted-foreground">Balance</span>
              </th>
              <th className="p-3 text-left font-semibold text-foreground whitespace-nowrap">Amount to Sell</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map((h, idx) => {
              const realIdx = holdings.indexOf(h);
              const isSelected = selected.has(realIdx);
              return (
                <tr
                  key={`${h.coin}-${h.coinName}-${realIdx}`}
                  className={`border-b border-border transition-colors cursor-pointer hover:bg-muted/30 ${
                    isSelected ? "bg-primary/5" : ""
                  }`}
                  onClick={() => onToggle(realIdx)}
                >
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggle(realIdx)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded accent-primary w-4 h-4 cursor-pointer"
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={h.logo}
                        alt={h.coin}
                        className="w-7 h-7 rounded-full bg-muted object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg"; }}
                      />
                      <div>
                        <div className="font-semibold text-foreground">{h.coin}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[120px]">{h.coinName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="text-foreground">{formatNum(h.totalHolding, 6)}</div>
                    <div className="text-xs text-muted-foreground">₹{formatNum(h.averageBuyPrice)}</div>
                  </td>
                  <td className="p-3 text-foreground">₹{formatNum(h.currentPrice)}</td>
                  <td className="p-3">
                    <div className={h.stcg.gain >= 0 ? "text-profit" : "text-loss"}>
                      {formatCurrency(h.stcg.gain)}
                    </div>
                    <div className="text-xs text-muted-foreground">{formatNum(h.stcg.balance, 6)}</div>
                  </td>
                  <td className="p-3">
                    <div className={h.ltcg.gain >= 0 ? "text-profit" : "text-loss"}>
                      {formatCurrency(h.ltcg.gain)}
                    </div>
                    <div className="text-xs text-muted-foreground">{formatNum(h.ltcg.balance, 6)}</div>
                  </td>
                  <td className="p-3 text-foreground">
                    {isSelected ? formatNum(h.totalHolding, 6) : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {holdings.length > INITIAL_SHOW && (
        <div className="p-3 text-center border-t border-border">
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-primary font-medium text-sm hover:underline"
          >
            {showAll ? "Show Less" : `View All (${holdings.length})`}
          </button>
        </div>
      )}
    </div>
  );
}
