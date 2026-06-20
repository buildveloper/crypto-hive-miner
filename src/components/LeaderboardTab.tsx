"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";

/**
 * Leaderboard placeholder — shows the local player's stats.
 * Will be expanded with on-chain leaderboard in Phase 6.
 */
export default function LeaderboardTab() {
  const { totalEarned, totalTaps, burnedHive, stakedHive, inventory } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const stats = [
    { label: "Total Earned", value: `${Math.floor(totalEarned).toLocaleString()} $HIVE`, icon: "💰" },
    { label: "Total Taps", value: totalTaps.toLocaleString(), icon: "👆" },
    { label: "Rigs Owned", value: inventory.length.toString(), icon: "🛠️" },
    { label: "Staked HIVE", value: `${stakedHive.toLocaleString()} $HIVE`, icon: "🏦" },
    { label: "Burned (Sink)", value: `${burnedHive.toLocaleString()} $HIVE`, icon: "🔥" },
  ];

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* ── Coming soon ───────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 text-center ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <span className="text-3xl">🏆</span>
        <p className={`text-sm font-semibold mt-1 ${isLight ? "text-gray-700" : "text-gray-300"}`}>Leaderboard Coming Soon</p>
        <p className={`text-xs mt-0.5 ${isLight ? "text-gray-400" : "text-gray-500"}`}>
          Compete with other players for top ranks and earn bonus rewards.
        </p>
      </div>

      {/* ── Your stats ────────────────────────────────────────── */}
      <p className={`text-xs font-semibold ${isLight ? "text-gray-600" : "text-gray-400"}`}>Your Stats</p>
      <div className="grid grid-cols-2 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`rounded-xl border p-3 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}
          >
            <p className="text-lg">{s.icon}</p>
            <p className={`text-lg font-bold ${isLight ? "text-emerald-700" : "text-neon-green"}`}>{s.value}</p>
            <p className={`text-[10px] ${isLight ? "text-gray-400" : "text-gray-500"}`}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
