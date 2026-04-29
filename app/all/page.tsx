import Link from "next/link";
import { getAllPoliticians } from "@/lib/data";
import {
  formatPct,
  pctColorClass,
  partyDotColor,
  partyNameClass,
  partyLabel,
} from "@/lib/format";

export default async function AllPage() {
  const politicians = await getAllPoliticians();

  const sorted = [...politicians].sort((a, b) => {
    const aLast = lastNameSort(a.politician_name);
    const bLast = lastNameSort(b.politician_name);
    return aLast.localeCompare(bLast);
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12">
      <div className="text-[11px] font-mono uppercase tracking-widest text-accent mb-3">
        Directory · {sorted.length} politicians
      </div>
      <h1 className="font-serif font-black text-3xl sm:text-5xl leading-tight tracking-tight text-ink-100 mb-3">
        Every politician with disclosed trades
      </h1>
      <p className="text-ink-400 mb-10 max-w-2xl text-sm sm:text-base">
        Including members with too few trades to qualify for the leaderboard.
        Use the search bar above to find someone fast, or scroll alphabetically.
      </p>

      <div>
        <div className="grid grid-cols-12 gap-4 px-3 py-2 text-[10px] uppercase tracking-widest text-ink-500 border-b border-ink-800">
          <div className="col-span-6">Politician</div>
          <div className="col-span-2 text-right">Closed</div>
          <div className="col-span-2 text-right">Open</div>
          <div className="col-span-2 text-right">Closed return</div>
        </div>

        {sorted.map((p) => (
          <Link
            key={p.politician_id}
            href={`/politician/${p.politician_id}/`}
            className="grid grid-cols-12 gap-4 px-3 py-2.5 hover:bg-ink-900/60 transition border-b border-ink-900 items-center"
          >
            <div className="col-span-6 min-w-0 flex items-center gap-2">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: partyDotColor(p.party) }}
                aria-hidden
              />
              <div className="min-w-0">
                <div className={`font-serif truncate ${partyNameClass(p.party)}`}>
                  {p.politician_name}
                </div>
                <div className="text-[11px] text-ink-500 mt-0.5 font-mono uppercase tracking-wider">
                  {partyLabel(p.party)} · {p.state_district || "—"}
                </div>
              </div>
            </div>
            <div className="col-span-2 text-right font-mono text-sm text-ink-300 tabular-nums">
              {p.closed_trade_count}
            </div>
            <div className="col-span-2 text-right font-mono text-sm text-ink-300 tabular-nums">
              {p.open_position_count}
            </div>
            <div
              className={`col-span-2 text-right font-mono text-sm tabular-nums ${pctColorClass(p.closed_return_disclosure_pct)}`}
            >
              {formatPct(p.closed_return_disclosure_pct)}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function lastNameSort(name: string): string {
  const tokens = name.trim().split(/\s+/);
  const last = tokens[tokens.length - 1] || "";
  if (/^(jr\.?|sr\.?|ii|iii|iv|v)$/i.test(last) && tokens.length >= 2) {
    return tokens[tokens.length - 2].toLowerCase();
  }
  return last.toLowerCase();
}
