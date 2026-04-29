import type { Party } from "./types";

export function formatPct(value: number | null | undefined, decimals = 2): string {
  if (value == null || Number.isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatUsd(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`;
  return `$${value.toFixed(0)}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return iso;
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const day = d.getUTCDate();
  const year = String(d.getUTCFullYear()).slice(-2);
  return `${month} ${day}, '${year}`;
}

export function pctColorClass(value: number | null | undefined): string {
  if (value == null) return "text-ink-400";
  if (value > 0) return "text-gain";
  if (value < 0) return "text-loss";
  return "text-ink-300";
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(startIso + "T00:00:00Z").getTime();
  const end = new Date(endIso + "T00:00:00Z").getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function ownerLabel(code: string): string {
  switch (code) {
    case "SP": return "Spouse";
    case "JT": return "Joint";
    case "DC": return "Dependent";
    default:   return "";
  }
}

/**
 * Tailwind class for politician name text color, by party.
 * Subtler than full crayon — desaturated so it reads as "data" not "rage."
 */
export function partyNameClass(party: Party): string {
  switch (party) {
    case "D": return "text-[#5b8def]";  // muted blue
    case "R": return "text-[#e26b6b]";  // muted red
    case "I": return "text-[#a884d4]";  // muted purple
    default:  return "text-ink-100";
  }
}

/**
 * Two-letter party label for compact display.
 */
export function partyLabel(party: Party): string {
  switch (party) {
    case "D": return "DEM";
    case "R": return "REP";
    case "I": return "IND";
    default:  return "—";
  }
}

/**
 * Border / accent color for the party — used for the small dot or
 * vertical bar marker.
 */
export function partyDotColor(party: Party): string {
  switch (party) {
    case "D": return "#5b8def";
    case "R": return "#e26b6b";
    case "I": return "#a884d4";
    default:  return "#888894";
  }
}
