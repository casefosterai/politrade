"use client";

import { useState } from "react";
import Link from "next/link";
import type { Party, Politician } from "@/lib/types";
import {
  formatPct,
  formatUsd,
  pctColorClass,
  partyDotColor,
  partyNameClass,
  partyLabel,
} from "@/lib/format";

type SortMode = "closed" | "open" | "volume";
type PartyFilter = "all" | "D" | "R" | "I";

const TABS: { mode: SortMode; label: string; sublabel: string }[] = [
  { mode: "closed", label: "Closed return", sublabel: "Realized — disclosure-anchored" },
  { mode: "open", label: "Open mark-to-market", sublabel: "Live — vs current price" },
  { mode: "volume", label: "Trade volume", sublabel: "Total cost basis disclosed" },
];

export default function Leaderboard({ politicians }: { politicians: Politician[] }) {
  const [mode, setMode] = useState<SortMode>("closed");
  const [partyFilter, setPartyFilter] = useState<PartyFilter>("all");

  const filtered =
    partyFilter === "all"
      ? politicians
      : politicians.filter((p) => p.party === partyFilter);

  const sorted = [...filtered].sort((a, b) => {
    if (mode === "closed") {
      return cmpDesc(a.closed_return_disclosure_pct, b.closed_return_disclosure_pct);
    }
    if (mode === "open") {
      return cmpDesc(a.open_mtm_return_disclosure_pct, b.open_mtm_return_disclosure_pct);
    }
    const av = a.closed_total_cost_basis_usd + a.open_total_cost_basis_usd;
    const bv = b.closed_total_cost_basis_usd + b.open_total_cost_basis_usd;
    return bv - av;
  });

  return (
    <section>
      {/* Sort tabs */}
      <div className="border-b border-ink-800 mb-2 flex overflow-x-auto thin-scroll">
        {TABS.map((t) => {
          const active = mode === t.mode;
          return (
            <button
              key={t.mode}
              onClick={() => setMode(t.mode)}
              className={`relative shrink-0 px-4 py-3 text-left transition ${
                active ? "text-ink-100" : "text-ink-400 hover:text-ink-200"
              }`}
            >
              <div className="text-xs sm:text-sm font-medium uppercase tracking-wider">
                {t.label}
              </div>
              <div className="text-[11px] text-ink-500 mt-0.5 hidden sm:block">
                {t.sublabel}
              </div>
              {active && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
              )}
            </button>
          );
        })}
      </div>

      {/* Party filter + helper text */}
      <div className="flex items-center justify-between flex-wrap gap-2 px-1 py-3">
        <p className="text-xs sm:text-sm text-ink-500">
          Tap any name for full trade history.
        </p>
        <div className="flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider">
          <PartyChip current={partyFilter} value="all" onClick={setPartyFilter} label="All" />
          <PartyChip current={partyFilter} value="D" onClick={setPartyFilter} label="Dem" />
          <PartyChip current={partyFilter} value="R" onClick={setPartyFilter} label="Rep" />
          <PartyChip current={partyFilter} value="I" onClick={setPartyFilter} label="Ind" />
        </div>
      </div>

      {/* Column headers (desktop only) */}
      <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-2 text-[10px] uppercase tracking-widest text-ink-500 border-b border-ink-900">
        <div className="col-span-1">#</div>
        <div className="col-span-4">Politician</div>
        <div className="col-span-2 text-right">Headline</div>
        <div className="col-span-2 text-right">Win rate</div>
        <div className="col-span-1 text-right">Closed</div>
        <div className="col-span-1 text-right">Open</div>
        <div className="col-span-1 text-right">Volume</div>
      </div>

      {/* Rows */}
      <div>
        {sorted.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-ink-500 italic">
            No politicians match this filter.
          </div>
        ) : (
          sorted.map((p, idx) => (
            <LeaderboardRow
              key={p.politician_id}
              p={p}
              rank={idx + 1}
              mode={mode}
              isTop={idx === 0}
            />
          ))
        )}
      </div>
    </section>
  );
}

function PartyChip({
  current,
  value,
  onClick,
  label,
}: {
  current: PartyFilter;
  value: PartyFilter;
  onClick: (v: PartyFilter) => void;
  label: string;
}) {
  const active = current === value;
  return (
    <button
      onClick={() => onClick(value)}
      className={`px-2.5 py-1 rounded transition ${
        active
          ? "bg-ink-700 text-ink-100"
          : "text-ink-400 hover:text-ink-200 hover:bg-ink-800"
      }`}
    >
      {label}
    </button>
  );
}

function LeaderboardRow({
  p,
  rank,
  mode,
  isTop,
}: {
  p: Politician;
  rank: number;
  mode: SortMode;
  isTop: boolean;
}) {
  const headlineValue =
    mode === "closed"
      ? p.closed_return_disclosure_pct
      : mode === "open"
      ? p.open_mtm_return_disclosure_pct
      : null;

  const totalVolume = p.closed_total_cost_basis_usd + p.open_total_cost_basis_usd;

  // The #1 row gets a slightly larger row height and a left accent bar.
  const heightClass = isTop ? "py-5 sm:py-6" : "py-3 sm:py-4";
  const nameSizeClass = isTop ? "text-lg sm:text-2xl" : "text-base sm:text-lg";
  const headlineSizeClass = isTop
    ? "text-2xl sm:text-3xl"
    : "text-lg sm:text-2xl";

  return (
    <Link
      href={`/politician/${p.politician_id}/`}
      className="block hover:bg-ink-900/60 transition border-b border-ink-900 relative"
    >
      {isTop && (
        <div
          className="absolute left-0 top-0 bottom-0 w-0.5"
          style={{ backgroundColor: partyDotColor(p.party) }}
          aria-hidden
        />
      )}
      <div className={`grid grid-cols-12 gap-2 sm:gap-4 px-3 sm:px-4 ${heightClass} items-center`}>
        {/* Rank */}
        <div className="col-span-1 font-mono text-xs sm:text-sm text-ink-500 tabular-nums">
          {String(rank).padStart(2, "0")}
        </div>

        {/* Name + district */}
        <div className="col-span-7 sm:col-span-4 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
              style={{ backgroundColor: partyDotColor(p.party) }}
              aria-hidden
            />
            <div
              className={`font-serif truncate leading-tight ${nameSizeClass} ${partyNameClass(p.party)}`}
            >
              {p.politician_name}
            </div>
          </div>
          <div className="text-[11px] text-ink-500 mt-0.5 font-mono uppercase tracking-wider pl-3.5">
            {partyLabel(p.party)} · {p.state_district || "—"} · House
          </div>
        </div>

        {/* Headline metric */}
        <div
          className={`col-span-4 sm:col-span-2 text-right font-mono font-medium tabular-nums ${headlineSizeClass} ${pctColorClass(
            headlineValue
          )}`}
        >
          {mode === "volume" ? formatUsd(totalVolume) : formatPct(headlineValue)}
        </div>

        {/* Mobile-only secondary metrics */}
        <div className="col-span-12 sm:hidden flex items-center gap-3 text-[11px] text-ink-400 font-mono mt-1 pl-[8.33%]">
          <span>win {p.closed_win_rate_pct ?? "—"}%</span>
          <span>·</span>
          <span>{p.closed_trade_count}c / {p.open_position_count}o</span>
          <span>·</span>
          <span>{formatUsd(totalVolume)}</span>
        </div>

        {/* Desktop secondary metrics */}
        <div className="hidden sm:block col-span-2 text-right font-mono text-sm text-ink-300 tabular-nums">
          {p.closed_win_rate_pct != null ? `${p.closed_win_rate_pct}%` : "—"}
        </div>
        <div className="hidden sm:block col-span-1 text-right font-mono text-sm text-ink-400 tabular-nums">
          {p.closed_trade_count}
        </div>
        <div className="hidden sm:block col-span-1 text-right font-mono text-sm text-ink-400 tabular-nums">
          {p.open_position_count}
        </div>
        <div className="hidden sm:block col-span-1 text-right font-mono text-xs text-ink-500 tabular-nums">
          {formatUsd(totalVolume)}
        </div>
      </div>
    </Link>
  );
}

function cmpDesc(a: number | null, b: number | null) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return b - a;
}
