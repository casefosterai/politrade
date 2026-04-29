import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllPoliticians, getPoliticianById } from "@/lib/data";
import {
  formatPct,
  formatUsd,
  formatDate,
  pctColorClass,
  ownerLabel,
  daysBetween,
  partyNameClass,
  partyDotColor,
  partyLabel,
} from "@/lib/format";
import type { ClosedPosition, OpenPosition, UnmatchedSale } from "@/lib/types";

export async function generateStaticParams() {
  const politicians = await getAllPoliticians();
  return politicians.map((p) => ({ slug: p.politician_id }));
}

export default async function PoliticianPage({
  params,
}: {
  params: { slug: string };
}) {
  const p = await getPoliticianById(params.slug);
  if (!p) notFound();

  const totalVolume = p.closed_total_cost_basis_usd + p.open_total_cost_basis_usd;
  const closedRet = p.closed_return_disclosure_pct;

  // Derive a one-sentence "what this means" from the headline metric.
  const summary = buildSummary(p);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-12">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs text-ink-400 hover:text-ink-200 mb-6 transition font-mono uppercase tracking-wider"
      >
        ← Leaderboard
      </Link>

      {/* Header — name, party, district */}
      <header className="mb-8">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-ink-500 mb-2">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: partyDotColor(p.party) }}
            aria-hidden
          />
          <span className="text-accent">
            {p.state_district || "—"} · {partyLabel(p.party)} · {p.chamber === "house" ? "U.S. House" : "U.S. Senate"}
          </span>
        </div>
        <h1
          className={`font-serif font-black text-4xl sm:text-5xl leading-tight tracking-tight ${partyNameClass(p.party)}`}
        >
          {p.politician_name}
        </h1>
      </header>

      {/* Primary metric — huge, with a one-sentence narrative. */}
      <section className="mb-10 border-y border-ink-800 py-8 sm:py-10">
        <div className="text-[10px] font-mono uppercase tracking-widest text-ink-500 mb-3">
          Closed return — disclosure-anchored
        </div>
        <div className="flex items-baseline gap-4 flex-wrap">
          <div
            className={`font-mono font-medium tabular-nums text-5xl sm:text-7xl ${pctColorClass(closedRet)}`}
          >
            {formatPct(closedRet)}
          </div>
          {closedRet != null && (
            <div className="text-ink-400 text-sm sm:text-base">
              across {p.closed_trade_count} closed positions
            </div>
          )}
        </div>
        <p className="text-ink-300 text-sm sm:text-base leading-relaxed max-w-2xl mt-4">
          {summary}
        </p>
      </section>

      {/* Secondary stats — smaller, supporting */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-ink-800 mb-10 rounded overflow-hidden">
        <SmallStat
          label="Open mark-to-market"
          value={formatPct(p.open_mtm_return_disclosure_pct)}
          colorClass={pctColorClass(p.open_mtm_return_disclosure_pct)}
          sublabel={
            p.open_position_count > 0
              ? `${p.open_position_count} positions`
              : "no open positions"
          }
        />
        <SmallStat
          label="Win rate"
          value={p.closed_win_rate_pct != null ? `${p.closed_win_rate_pct}%` : "—"}
          colorClass="text-ink-100"
          sublabel="of closed positions positive"
        />
        <SmallStat
          label="Politician's actual"
          value={formatPct(p.closed_return_transaction_pct)}
          colorClass={pctColorClass(p.closed_return_transaction_pct)}
          sublabel="vs transaction-date prices"
        />
        <SmallStat
          label="Total volume"
          value={formatUsd(totalVolume)}
          colorClass="text-ink-100"
          sublabel="all disclosed trade size"
        />
      </section>

      {/* Closed positions — the answer */}
      <Section
        title="Closed positions"
        sub={`${p.closed_positions.length} total — ranked by return`}
      >
        {p.closed_positions.length === 0 ? (
          <Empty text="No closed positions for this member yet." />
        ) : (
          <ClosedPositionsTable positions={p.closed_positions} />
        )}
      </Section>

      {/* Open positions — currently held */}
      <Section
        title="Open positions"
        sub={`${p.open_positions.length} total — currently held, mark-to-market vs today`}
      >
        {p.open_positions.length === 0 ? (
          <Empty text="No open positions for this member." />
        ) : (
          <OpenPositionsTable positions={p.open_positions} />
        )}
      </Section>

      {/* Transparency footer — unmatched + excluded */}
      {p.unmatched_sales.length > 0 && (
        <Section
          title="Unmatched sales"
          sub={`${p.unmatched_sales.length} sales of positions opened before our data window`}
        >
          <UnmatchedTable sales={p.unmatched_sales} />
        </Section>
      )}

      {Object.keys(p.excluded_by_reason).length > 0 && (
        <Section
          title="Excluded from return math"
          sub="Trades disclosed but flagged as not retail-replicable signals"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(p.excluded_by_reason).map(([reason, count]) => (
              <div
                key={reason}
                className="flex items-center justify-between border border-ink-800 rounded px-3 py-2 bg-ink-900/40"
              >
                <span className="text-sm text-ink-300">
                  {humanizeReason(reason)}
                </span>
                <span className="font-mono text-sm tabular-nums text-ink-100">
                  {count.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {p.untracked_tickers.length > 0 && (
        <Section
          title="Untracked tickers"
          sub="Positions in tickers we couldn't price (foreign, OTC, delisted)"
        >
          <div className="text-sm text-ink-300 font-mono">
            {p.untracked_tickers.join(" · ")}
          </div>
        </Section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function buildSummary(p: any): string {
  const ret = p.closed_return_disclosure_pct;
  if (ret == null) {
    if (p.open_position_count > 0) {
      return `No closed positions yet to measure return — currently holds ${p.open_position_count} open positions.`;
    }
    return "Not enough data yet to compute a meaningful return.";
  }

  const direction = ret > 0 ? "up" : "down";
  const winRate = p.closed_win_rate_pct;
  const winText = winRate != null ? ` Win rate: ${winRate}%.` : "";
  return `If you'd copied every disclosed trade on the day it became public, you'd be ${direction} ${formatPct(ret)} on the closed positions.${winText}`;
}

function SmallStat({
  label,
  value,
  sublabel,
  colorClass,
}: {
  label: string;
  value: string;
  sublabel: string;
  colorClass: string;
}) {
  return (
    <div className="bg-ink-950 px-4 py-3">
      <div className="text-[10px] font-mono uppercase tracking-widest text-ink-500 mb-1">
        {label}
      </div>
      <div className={`font-mono font-medium text-lg sm:text-xl tabular-nums ${colorClass}`}>
        {value}
      </div>
      <div className="text-[11px] text-ink-500 mt-1 leading-tight">
        {sublabel}
      </div>
    </div>
  );
}

function Section({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <div className="mb-3">
        <h2 className="font-serif text-2xl text-ink-100">{title}</h2>
        {sub && (
          <div className="text-xs text-ink-500 mt-1 font-mono uppercase tracking-wider">
            {sub}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="text-sm text-ink-500 italic px-4 py-6 border border-dashed border-ink-800 rounded">
      {text}
    </div>
  );
}

function ClosedPositionsTable({ positions }: { positions: ClosedPosition[] }) {
  const sorted = [...positions].sort((a, b) => {
    const av = a.return_disclosure_pct;
    const bv = b.return_disclosure_pct;
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    return bv - av;
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-widest text-ink-500 border-b border-ink-800">
            <Th>Ticker</Th>
            <Th>Owner</Th>
            <Th>Entered</Th>
            <Th>Closed</Th>
            <Th align="right">Held</Th>
            <Th align="right">Cost</Th>
            <Th align="right">Return</Th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => {
            const held = daysBetween(c.purchase_disclosure_date, c.sale_disclosure_date);
            return (
              <tr
                key={c.purchase_trade_id + "->" + c.sale_trade_id}
                className="border-b border-ink-900/50 hover:bg-ink-900/40"
              >
                <Td>
                  <div className="font-mono font-medium text-ink-100">
                    {c.ticker}
                  </div>
                  {c.closed_via === "merger" && (
                    <div className="text-[10px] text-accent uppercase tracking-wider mt-0.5">
                      via merger
                    </div>
                  )}
                </Td>
                <Td>
                  <span className="text-xs text-ink-400">
                    {ownerLabel(c.owner) || "Self"}
                  </span>
                </Td>
                <Td>
                  <span className="font-mono text-xs text-ink-300">
                    {formatDate(c.purchase_disclosure_date)}
                  </span>
                </Td>
                <Td>
                  <span className="font-mono text-xs text-ink-300">
                    {formatDate(c.sale_disclosure_date)}
                  </span>
                </Td>
                <Td align="right">
                  <span className="font-mono text-xs text-ink-400">{held}d</span>
                </Td>
                <Td align="right">
                  <span className="font-mono text-xs text-ink-400">
                    {formatUsd(c.cost_basis_usd)}
                  </span>
                </Td>
                <Td align="right">
                  <span
                    className={`font-mono font-medium tabular-nums ${pctColorClass(c.return_disclosure_pct)}`}
                  >
                    {formatPct(c.return_disclosure_pct)}
                  </span>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function OpenPositionsTable({ positions }: { positions: OpenPosition[] }) {
  const sorted = [...positions].sort((a, b) => {
    const av = a.mtm_return_disclosure_pct;
    const bv = b.mtm_return_disclosure_pct;
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    return bv - av;
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-widest text-ink-500 border-b border-ink-800">
            <Th>Ticker</Th>
            <Th>Owner</Th>
            <Th>Entered</Th>
            <Th align="right">Cost</Th>
            <Th align="right">Mark-to-market</Th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((o) => (
            <tr
              key={o.purchase_trade_id}
              className="border-b border-ink-900/50 hover:bg-ink-900/40"
            >
              <Td>
                <div className="font-mono font-medium text-ink-100">
                  {o.ticker}
                </div>
              </Td>
              <Td>
                <span className="text-xs text-ink-400">
                  {ownerLabel(o.owner) || "Self"}
                </span>
              </Td>
              <Td>
                <span className="font-mono text-xs text-ink-300">
                  {formatDate(o.purchase_disclosure_date)}
                </span>
              </Td>
              <Td align="right">
                <span className="font-mono text-xs text-ink-400">
                  {formatUsd(o.cost_basis_usd)}
                </span>
              </Td>
              <Td align="right">
                <span
                  className={`font-mono font-medium tabular-nums ${pctColorClass(o.mtm_return_disclosure_pct)}`}
                >
                  {formatPct(o.mtm_return_disclosure_pct)}
                </span>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UnmatchedTable({ sales }: { sales: UnmatchedSale[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-widest text-ink-500 border-b border-ink-800">
            <Th>Ticker</Th>
            <Th>Sold</Th>
            <Th align="right">Proceeds</Th>
          </tr>
        </thead>
        <tbody>
          {sales.map((u) => (
            <tr key={u.sale_trade_id} className="border-b border-ink-900/50">
              <Td>
                <span className="font-mono font-medium text-ink-200">
                  {u.ticker}
                </span>
              </Td>
              <Td>
                <span className="font-mono text-xs text-ink-300">
                  {formatDate(u.sale_disclosure_date)}
                </span>
              </Td>
              <Td align="right">
                <span className="font-mono text-xs text-ink-300">
                  {formatUsd(u.proceeds_usd)}
                </span>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th className={`py-2 px-3 font-medium ${align === "right" ? "text-right" : "text-left"}`}>
      {children}
    </th>
  );
}

function Td({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td className={`py-2.5 px-3 align-middle ${align === "right" ? "text-right" : "text-left"}`}>
      {children}
    </td>
  );
}

function humanizeReason(reason: string): string {
  switch (reason) {
    case "dividend_reinvestment":
      return "Dividend reinvestments";
    case "professionally_managed":
      return "Professionally-managed accounts";
    case "options_not_supported":
      return "Options trades (not currently supported)";
    case "options_misclassified_as_stock":
      return "Options misclassified by filer as stocks";
    default:
      return reason.replace(/_/g, " ");
  }
}
