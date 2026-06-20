"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import WalletPanel from "./WalletPanel";

/** Compact number formatter. */
function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  const s = [
    { t: 1e12, s: "T" },
    { t: 1e9, s: "B" },
    { t: 1e6, s: "M" },
    { t: 1e3, s: "K" },
  ];
  for (const x of s) if (n >= x.t) return (n / x.t).toFixed(1).replace(/\.0$/, "") + x.s;
  return Math.floor(n).toLocaleString();
}

export default function Navbar() {
  const hive = useGameStore((s) => s.resources.hive);
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);

  return (
    <nav
      className={`
        sticky top-0 z-30 flex items-center justify-between px-3 sm:px-6 py-2
        border-b backdrop-blur-md
        dark:bg-dark-bg/80 dark:border-dark-border
        light:bg-white/80 light:border-gray-200
      `}
    >
      {/* ── Logo ───────────────────────────────────────────── */}
      <div className="flex items-center gap-2 select-none">
        <span className="text-xl">🐝</span>
        <span
          className={`
            hidden sm:inline text-sm font-bold tracking-wider
            dark:text-neon-green dark:text-shadow-neon
            light:text-emerald-700
          `}
        >
          CRYPTO HIVE MINER
        </span>
        <span className="sm:hidden text-xs font-bold dark:text-neon-green light:text-emerald-700">
          CHM
        </span>
      </div>

      {/* ── Right side ──────────────────────────────────────── */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* $HIVE badge */}
        <div
          className={`
            flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold
            dark:bg-dark-card dark:border dark:border-dark-border
            light:bg-gray-100 light:border light:border-gray-200
          `}
        >
          <span>🍯</span>
          <span className="dark:text-neon-green light:text-emerald-600 tabular-nums">
            {fmt(hive)}
          </span>
          <span className="opacity-50">$HIVE</span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggle}
          aria-label="Toggle theme"
          className={`
            p-2 rounded-lg text-sm transition-all duration-200
            dark:bg-dark-card dark:border dark:border-dark-border dark:hover:bg-dark-card-hover
            light:bg-gray-100 light:border light:border-gray-200 light:hover:bg-gray-200
          `}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>

        {/* Wallet */}
        <WalletPanel />
      </div>
    </nav>
  );
}
