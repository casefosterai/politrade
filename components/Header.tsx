import Link from "next/link";
import SearchBar from "./SearchBar";
import type { SearchablePolitician } from "@/lib/types";

export default function Header({
  politicians,
}: {
  politicians: SearchablePolitician[];
}) {
  return (
    <header className="border-b border-ink-800/80 bg-ink-950/95 backdrop-blur-sm sticky top-0 z-40">
      <div className="accent-bar" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4 sm:gap-6">
        <Link
          href="/"
          className="font-serif font-black text-lg sm:text-xl tracking-tight text-ink-100 hover:text-white transition shrink-0"
        >
          POLI<span className="text-accent">·</span>TRADE
        </Link>

        <nav className="hidden sm:flex items-center gap-5 text-sm text-ink-300">
          <Link href="/" className="hover:text-ink-100 transition">
            Leaderboard
          </Link>
          <Link href="/all/" className="hover:text-ink-100 transition">
            All
          </Link>
        </nav>

        <div className="ml-auto flex-1 sm:flex-none sm:w-72 max-w-xs">
          <SearchBar politicians={politicians} />
        </div>
      </div>
    </header>
  );
}
