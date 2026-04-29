import type { ReturnsData } from "@/lib/types";

export default function Footer({ data }: { data: ReturnsData }) {
  return (
    <footer className="border-t border-ink-800/80 mt-20 pt-10 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid sm:grid-cols-3 gap-8 text-xs text-ink-400">
        <div>
          <div className="font-serif font-black text-base text-ink-200 mb-2">
            POLI<span className="text-accent">·</span>TRADE
          </div>
          <p className="leading-relaxed">
            The retail-replicable return on every disclosed trade in the U.S. House.
            Data scraped from the Clerk's office, refreshed twice daily.
          </p>
        </div>

        <div>
          <div className="text-ink-200 font-medium mb-2">Methodology</div>
          <p className="leading-relaxed">
            Returns calculated using each ticker's close price on the trade's
            disclosure date as cost basis — the price retail could realistically
            replicate. Filings in dividend-reinvestment or professionally-managed
            accounts are excluded from the math.
          </p>
        </div>

        <div>
          <div className="text-ink-200 font-medium mb-2">Source</div>
          <p className="leading-relaxed">
            <a
              href="https://disclosures-clerk.house.gov/FinancialDisclosure"
              className="underline hover:text-ink-100 transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              House Office of the Clerk
            </a>
            <br />
            Last refreshed: <span className="font-mono">{data.generated_at}</span>
            <br />
            <span className="font-mono">{data.totals.trade_records.toLocaleString()}</span>{" "}
            trade records ·{" "}
            <span className="font-mono">{data.totals.politicians_total}</span> politicians
          </p>
        </div>
      </div>
    </footer>
  );
}
