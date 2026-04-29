import { getLeaderboard, getReturnsData } from "@/lib/data";
import Leaderboard from "@/components/Leaderboard";

export default async function HomePage() {
  const [leaderboard, data] = await Promise.all([
    getLeaderboard(),
    getReturnsData(),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-10">
      {/* Hero — single, focused message. */}
      <section className="mb-10 sm:mb-12 max-w-3xl">
        <div className="text-[11px] font-mono uppercase tracking-widest text-accent mb-3">
          U.S. House · {leaderboard.length} members ranked
        </div>
        <h1 className="font-serif font-black text-4xl sm:text-6xl leading-[1.05] tracking-tight text-ink-100 mb-4">
          The trades you could{" "}
          <span className="italic font-medium text-accent">actually</span>{" "}
          have copied.
        </h1>
        <p className="text-ink-400 text-base sm:text-lg leading-relaxed max-w-xl">
          Returns calculated from the day each trade became public — what
          retail could realistically replicate.
        </p>
      </section>

      {/* Leaderboard — the main act. */}
      <Leaderboard politicians={leaderboard} />

      {/* Stats strip moved below — supporting context, not competing. */}
      <section className="mt-12 pt-8 border-t border-ink-900">
        <div className="text-[10px] font-mono uppercase tracking-widest text-ink-500 mb-4">
          Dataset
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-ink-800 rounded overflow-hidden">
          <Stat label="Total trades tracked" value={data.totals.trade_records.toLocaleString()} />
          <Stat label="Closed positions" value={data.totals.closed_positions.toLocaleString()} />
          <Stat label="Open positions" value={data.totals.open_positions.toLocaleString()} />
          <Stat
            label="Politicians on board"
            value={`${data.totals.politicians_on_leaderboard} / ${data.totals.politicians_total}`}
          />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-ink-950 px-4 py-4">
      <div className="text-[10px] font-mono uppercase tracking-widest text-ink-500 mb-1">
        {label}
      </div>
      <div className="font-serif font-medium text-xl sm:text-2xl text-ink-100 tabular-nums">
        {value}
      </div>
    </div>
  );
}
