import type { Politician, ReturnsData, SearchablePolitician } from "./types";

/**
 * URL to the live returns.json in the scraper repo. The cron updates this
 * twice a day; whenever the webapp is rebuilt (manually or via Vercel deploy
 * hook), it picks up the latest data.
 */
const RETURNS_JSON_URL =
  "https://raw.githubusercontent.com/casefosterai/house-trade-scraper/main/data/returns.json";

let cachedData: ReturnsData | null = null;

export async function getReturnsData(): Promise<ReturnsData> {
  if (cachedData) return cachedData;

  const res = await fetch(RETURNS_JSON_URL, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch returns.json from ${RETURNS_JSON_URL}: ${res.status} ${res.statusText}`
    );
  }

  const data = (await res.json()) as ReturnsData;
  cachedData = data;
  return data;
}

export async function getLeaderboard(): Promise<Politician[]> {
  const data = await getReturnsData();
  const min = data.min_closed_for_leaderboard;
  return data.politicians.filter((p) => p.closed_trade_count >= min);
}

export async function getAllPoliticians(): Promise<Politician[]> {
  const data = await getReturnsData();
  return data.politicians;
}

export async function getPoliticianById(id: string): Promise<Politician | null> {
  const data = await getReturnsData();
  return data.politicians.find((p) => p.politician_id === id) ?? null;
}

/**
 * Lightweight subset for the search bar — only the fields the dropdown
 * needs to render. Sized for inclusion in every page's HTML without
 * bloating the payload.
 */
export async function getSearchablePoliticians(): Promise<SearchablePolitician[]> {
  const data = await getReturnsData();
  return data.politicians.map((p) => ({
    politician_id: p.politician_id,
    politician_name: p.politician_name,
    state_district: p.state_district,
    party: p.party,
    closed_trade_count: p.closed_trade_count,
    open_position_count: p.open_position_count,
  }));
}
