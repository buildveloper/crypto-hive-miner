"use client";

import { useGameStore, nextCost } from "@/store/gameStore";
import { useEffect, useState } from "react";
import { useThemeStore } from "@/store/themeStore";

/** Formats large numbers compactly (e.g. 1.2K, 3.5M, 2.1B). */
function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  const suffixes = [
    { threshold: 1e12, suffix: "T" },
    { threshold: 1e9, suffix: "B" },
    { threshold: 1e6, suffix: "M" },
    { threshold: 1e3, suffix: "K" },
  ];
  for (const s of suffixes) {
    if (n >= s.threshold) {
      return (n / s.threshold).toFixed(1).replace(/\.0$/, "") + s.suffix;
    }
  }
  return Math.floor(n).toLocaleString();
}

export default function ResourceCounter() {
  const { resources, passivePerSecond, multiplier, upgrades } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const [nextGoal, setNextGoal] = useState<string | null>(null);
  useEffect(() => {
    const affordable = upgrades.find((u) => {
      if (u.maxLevel > 0 && u.level >= u.maxLevel) return false;
      return nextCost(u) <= resources.hive * 3;
    });
    setNextGoal(affordable ? affordable.name : null);
  }, [resources.hive, upgrades]);

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🍯</span>
        <span
          className={`text-4xl font-bold tabular-nums ${
            isLight
              ? "text-emerald-600 text-shadow-neon"
              : "text-neon-green text-shadow-neon"
          }`}
        >
          {fmt(resources.hive)}
        </span>
        <span
          className={`text-lg font-semibold ${
            isLight ? "text-gray-500" : "text-gray-400"
          }`}
        >
          $HIVE
        </span>
      </div>

      <div
        className={`flex gap-4 text-sm ${
          isLight ? "text-gray-400" : "text-gray-400"
        }`}
      >
        <span title="$HIVE per second">
          ⚡ {fmt(passivePerSecond * multiplier)}/s
        </span>
        <span title="Global multiplier">
          🐝 {multiplier.toFixed(1)}x
        </span>
      </div>

      {nextGoal && (
        <p
          className={`mt-1 text-xs animate-glow-pulse ${
            isLight ? "text-amber-600" : "text-neon-purple"
          }`}
        >
          Next upgrade: {nextGoal}
        </p>
      )}
    </div>
  );
}
