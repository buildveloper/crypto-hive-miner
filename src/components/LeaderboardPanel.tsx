"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import { useMemo } from "react";
import type { LeaderboardEntry } from "@/types/achievements";
import { RARITY_CONFIGS } from "@/config/nfts";

function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  for (const x of [{ t: 1e12, s: "T" }, { t: 1e9, s: "B" }, { t: 1e6, s: "M" }, { t: 1e3, s: "K" }])
    if (n >= x.t) return (n / x.t).toFixed(1).replace(/\.0$/, "") + x.s;
  return Math.floor(n).toLocaleString();
}

/** Generate mock leaderboard data for demonstration. */
function generateMockLeaderboard(localPower: number, localName: string): LeaderboardEntry[] {
  const names = [
    "CryptoWhale", "HiveQueen", "SolMiner", "BlockBee", "TokenFarmer",
    "RigMaster", "HoneyHunter", "DevnetDiver", "StakeLord", "NftKing",
    "YieldSeeker", "MintBro", "AirdropJoe", "DiamondHands", "MoonBaker",
    "HivePilot", "ChainCrafter", "DegenBee", "FarmKing", "WaxWorker",
  ];

  const entries: LeaderboardEntry[] = [];

  for (let i = 0; i < 100; i++) {
    const base = 1_000_000 - i * 8_000 + Math.floor(Math.random() * 5_000);
    const nftScore = Math.floor(Math.random() * 50_000);
    entries.push({
      rank: i + 1,
      name: names[i % names.length] + (i >= names.length ? `${i}` : ""),
      address: `${Math.random().toString(36).slice(2, 6)}..${Math.random().toString(36).slice(2, 6)}`,
      hivePower: base + nftScore,
      totalEarned: base,
      stakedHive: Math.floor(Math.random() * base * 0.3),
      nftScore,
    });
  }

  // Inject local player
  const localIdx = Math.floor(Math.random() * 30) + 10;
  entries[localIdx] = {
    rank: localIdx + 1,
    name: localName || "You",
    address: "your..wallet",
    hivePower: localPower,
    totalEarned: localPower,
    stakedHive: Math.floor(localPower * 0.2),
    nftScore: Math.floor(localPower * 0.1),
  };

  // Re-sort by hivePower descending
  entries.sort((a, b) => b.hivePower - a.hivePower);
  entries.forEach((e, i) => { e.rank = i + 1; });

  return entries;
}

export default function LeaderboardPanel() {
  const { totalEarned, stakedHive, inventory, stakingPositions } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  // Compute local Hive Power
  const localPower = useMemo(() => {
    const nftScore = inventory.reduce((sum, r) => {
      const rc = RARITY_CONFIGS[r.rarity];
      const weight = rc ? (r.rarity === "Common" ? 10 : r.rarity === "Rare" ? 50 : r.rarity === "Epic" ? 200 : 1000) : 1;
      return sum + weight * r.level;
    }, 0);
    return totalEarned + stakedHive * 1.5 + nftScore;
  }, [totalEarned, stakedHive, inventory]);

  const entries = useMemo(() => generateMockLeaderboard(localPower, "You"), [localPower]);

  // Highlight local player row
  const localRank = entries.findIndex((e) => e.name === "You") + 1;

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* ── Your rank ──────────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-xs ${isLight ? "text-gray-500" : "text-gray-400"}`}>Your Hive Power</p>
            <p className={`text-2xl font-bold ${isLight ? "text-emerald-700" : "text-neon-green"}`}>{fmt(localPower)}</p>
          </div>
          <div className="text-right">
            <p className={`text-xs ${isLight ? "text-gray-500" : "text-gray-400"}`}>Global Rank</p>
            <p className={`text-3xl font-bold ${isLight ? "text-gray-800" : "text-white"}`}>#{localRank}</p>
          </div>
        </div>
      </div>

      {/* ── Top 100 header ─────────────────────────────────────── */}
      <div className={`flex items-center justify-between px-1 ${isLight ? "text-gray-500" : "text-gray-400"}`}>
        <p className="text-xs font-semibold">Top 100 Miners</p>
        <p className="text-[10px]">Refreshes every 30s</p>
      </div>

      {/* ── Leaderboard list ───────────────────────────────────── */}
      <div className="max-h-[55vh] overflow-y-auto space-y-1 pr-1">
        {entries.map((entry, i) => {
          const isLocal = entry.name === "You";
          return (
            <div
              key={i}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all
                ${isLocal
                  ? isLight ? "bg-emerald-50 border border-emerald-200" : "bg-neon-green/10 border border-neon-green/30"
                  : isLight ? "bg-white border border-gray-100" : "bg-dark-card border border-dark-border"
                }
              `}
            >
              {/* Rank */}
              <span className={`w-6 text-center font-bold ${isLight ? "text-gray-500" : "text-gray-400"}`}>
                {entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : `#${entry.rank}`}
              </span>

              {/* Name */}
              <span className={`flex-1 font-semibold truncate ${isLocal ? (isLight ? "text-emerald-700" : "text-neon-green") : (isLight ? "text-gray-800" : "text-white")}`}>
                {entry.name}
              </span>

              {/* Stats */}
              <span className={`hidden sm:block w-16 text-right tabular-nums ${isLight ? "text-gray-500" : "text-gray-400"}`}>
                {fmt(entry.totalEarned)}
              </span>
              <span className={`hidden sm:block w-12 text-right tabular-nums ${isLight ? "text-gray-400" : "text-gray-500"}`}>
                {fmt(entry.stakedHive)}s
              </span>
              <span className={`w-20 text-right font-bold tabular-nums ${isLight ? "text-emerald-600" : "text-neon-green"}`}>
                {fmt(entry.hivePower)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
