/**
 * Types matching the schema produced by the scraper repo's compute_returns.py.
 *
 * If the scraper changes its output shape, update these types in lockstep
 * — TypeScript will flag the mismatches.
 */

export type Party = "D" | "R" | "I" | null;

export type ClosedPosition = {
  ticker: string;
  asset_description: string;
  owner: string;
  subholding_of: string | null;
  purchase_trade_id: string;
  sale_trade_id: string;
  purchase_date: string;
  purchase_disclosure_date: string;
  sale_date: string;
  sale_disclosure_date: string;
  cost_basis_usd: number;
  closed_via: "sale" | "merger";
  return_disclosure_pct: number | null;
  return_transaction_pct: number | null;
  priceable: boolean;
};

export type OpenPosition = {
  ticker: string;
  asset_description: string;
  owner: string;
  subholding_of: string | null;
  purchase_trade_id: string;
  purchase_date: string;
  purchase_disclosure_date: string;
  cost_basis_usd: number;
  mtm_return_disclosure_pct: number | null;
  mtm_return_transaction_pct: number | null;
  priceable: boolean;
};

export type UnmatchedSale = {
  ticker: string;
  asset_description: string;
  owner: string;
  subholding_of: string | null;
  sale_trade_id: string;
  sale_date: string;
  sale_disclosure_date: string;
  proceeds_usd: number;
};

export type Politician = {
  politician_id: string;
  politician_name: string;
  chamber: "house" | "senate";
  state_district: string;
  party: Party;

  closed_return_disclosure_pct: number | null;
  closed_return_transaction_pct: number | null;
  closed_win_rate_pct: number | null;
  closed_avg_return_pct: number | null;
  closed_trade_count: number;
  closed_priceable_count: number;
  closed_total_cost_basis_usd: number;

  open_mtm_return_disclosure_pct: number | null;
  open_position_count: number;
  open_priceable_count: number;
  open_total_cost_basis_usd: number;

  unmatched_sale_count: number;
  untracked_tickers: string[];
  excluded_by_reason: Record<string, number>;

  closed_positions: ClosedPosition[];
  open_positions: OpenPosition[];
  unmatched_sales: UnmatchedSale[];
};

export type ReturnsTotals = {
  trade_records: number;
  closed_positions: number;
  open_positions: number;
  unmatched_sales: number;
  skipped: Record<string, number>;
  politicians_total: number;
  politicians_on_leaderboard: number;
};

export type ReturnsData = {
  generated_at: string;
  min_closed_for_leaderboard: number;
  totals: ReturnsTotals;
  politicians: Politician[];
};

/**
 * Lightweight subset for header search — keeps the per-page payload small.
 * Shipped to the layout via a tiny JSON instead of the full politician list.
 */
export type SearchablePolitician = {
  politician_id: string;
  politician_name: string;
  state_district: string;
  party: Party;
  closed_trade_count: number;
  open_position_count: number;
};
