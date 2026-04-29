"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import type { SearchablePolitician } from "@/lib/types";
import { partyNameClass, partyDotColor } from "@/lib/format";

export default function SearchBar({
  politicians,
  className = "",
}: {
  politicians: SearchablePolitician[];
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return politicians
      .filter((p) => p.politician_name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, politicians]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => query && setOpen(true)}
        placeholder="Search politician…"
        className="w-full bg-ink-800 border border-ink-700 rounded-md px-3 py-1.5 text-sm placeholder-ink-500 focus:border-accent/50 outline-none transition"
        aria-label="Search politician by name"
      />

      {open && matches.length > 0 && (
        <div
          className="thin-scroll absolute right-0 left-0 mt-1 bg-ink-900 border border-ink-700 rounded-md shadow-2xl max-h-80 overflow-y-auto z-50"
          role="listbox"
        >
          {matches.map((p) => (
            <Link
              key={p.politician_id}
              href={`/politician/${p.politician_id}/`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2 hover:bg-ink-800 transition border-b border-ink-800 last:border-b-0"
              role="option"
            >
              <div className="min-w-0 flex items-center gap-2">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: partyDotColor(p.party) }}
                  aria-hidden
                />
                <div className="min-w-0">
                  <div className={`text-sm font-serif truncate ${partyNameClass(p.party)}`}>
                    {p.politician_name}
                  </div>
                  <div className="text-xs text-ink-400 mt-0.5 font-mono">
                    {p.state_district || "—"}
                  </div>
                </div>
              </div>
              <div className="text-xs text-ink-400 font-mono whitespace-nowrap pl-3">
                {p.closed_trade_count}c · {p.open_position_count}o
              </div>
            </Link>
          ))}
        </div>
      )}

      {open && query.trim() && matches.length === 0 && (
        <div className="absolute right-0 left-0 mt-1 bg-ink-900 border border-ink-700 rounded-md px-3 py-2 text-sm text-ink-400 z-50">
          No politicians match "{query.trim()}"
        </div>
      )}
    </div>
  );
}
