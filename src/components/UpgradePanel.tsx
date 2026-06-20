"use client";

import { useGameStore, nextCost } from "@/store/gameStore";
import { useState } from "react";
import { useThemeStore } from "@/store/themeStore";

function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  const s = [
    { threshold: 1e12, suffix: "T" },
    { threshold: 1e9, suffix: "B" },
    { threshold: 1e6, suffix: "M" },
    { threshold: 1e3, suffix: "K" },
  ];
  for (const x of s) {
    if (n >= x.threshold) return (n / x.threshold).toFixed(1).replace(/\.0$/, "") + x.suffix;
  }
  return Math.floor(n).toLocaleString();
}

interface UpgradePanelProps {
  /** Called when an upgrade is purchased (for sound effects). */
  onUpgrade?: () => void;
}

export default function UpgradePanel({ onUpgrade }: UpgradePanelProps) {
  const { upgrades, resources, buyUpgrade } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`
        hidden lg:flex flex-col
        w-full max-w-sm
        rounded-xl border
        ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}
        ${collapsed ? "max-h-14 overflow-hidden" : "max-h-[70vh]"}
        transition-all duration-300
      `}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <button
        className={`flex items-center justify-between px-4 py-3 border-b transition-colors ${
          isLight
            ? "border-gray-200 hover:bg-gray-50"
            : "border-dark-border hover:bg-dark-card-hover"
        }`}
        onClick={() => setCollapsed(!collapsed)}
      >
        <span
          className={`text-sm font-semibold flex items-center gap-2 ${
            isLight ? "text-amber-600" : "text-neon-purple text-shadow-purple"
          }`}
        >
          🛠️ UPGRADE SHOP
        </span>
        <span className="text-gray-500 text-sm">{collapsed ? "▸" : "▾"}</span>
      </button>

      {/* ── Upgrade list ───────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {upgrades.map((upgrade) => {
          const maxed = upgrade.maxLevel > 0 && upgrade.level >= upgrade.maxLevel;
          const cost = nextCost(upgrade);
          const affordable = resources.hive >= cost && !maxed;

          const effectText =
            upgrade.type === "click"
              ? `+${upgrade.effectPerLevel} per tap`
              : upgrade.type === "multiplier"
                ? `+${(upgrade.effectPerLevel * 100).toFixed(0)}% all`
                : `+${upgrade.effectPerLevel}/s passive`;

          return (
            <button
              key={upgrade.id}
              disabled={!affordable}
              onClick={() => {
                const ok = buyUpgrade(upgrade.id);
                if (ok) onUpgrade?.();
              }}
              className={`
                w-full flex items-start gap-3 p-3 rounded-lg text-left
                transition-all duration-200
                ${
                  affordable
                    ? isLight
                      ? "bg-gray-50 border border-emerald-200 hover:border-emerald-400 hover:shadow-[0_0_12px_rgba(5,150,105,0.12)]"
                      : "bg-dark-card-hover border border-neon-green/20 hover:border-neon-green/50 hover:shadow-[0_0_15px_rgba(57,255,20,0.15)]"
                    : `border cursor-not-allowed ${
                        isLight
                          ? "bg-gray-50 border-gray-200 opacity-40"
                          : "bg-dark-card border-dark-border opacity-40"
                      }`
                }
              `}
            >
              <span className="text-2xl leading-none mt-0.5">{upgrade.icon}</span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      isLight ? "text-gray-800" : "text-white"
                    }`}
                  >
                    {upgrade.name}
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isLight ? "text-amber-600" : "text-neon-cyan"
                    }`}
                  >
                    Lv.{upgrade.level}
                  </span>
                </div>

                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                  {upgrade.description}
                </p>

                <div className="flex items-center justify-between mt-1.5">
                  <span
                    className={`text-xs ${
                      isLight ? "text-emerald-600/80" : "text-neon-green/80"
                    }`}
                  >
                    {maxed ? "⭐ MAXED" : `${fmt(cost)} $HIVE`}
                  </span>
                  <span className="text-xs text-gray-500">{effectText}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
