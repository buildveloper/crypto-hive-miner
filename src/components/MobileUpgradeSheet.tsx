"use client";

import { useGameStore, nextCost } from "@/store/gameStore";
import { useState } from "react";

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

/**
 * Bottom-sheet upgrade panel for mobile.
 * Replaces the sidebar on screens < 1024px.
 */
interface MobileUpgradeSheetProps {
  /** Called when an upgrade is purchased. */
  onUpgrade?: () => void;
}

export default function MobileUpgradeSheet({ onUpgrade }: MobileUpgradeSheetProps) {
  const { upgrades, resources, buyUpgrade } = useGameStore();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* ── FAB to open ──────────────────────────────────────── */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-20 w-14 h-14 rounded-full bg-neon-purple text-white text-2xl shadow-xl shadow-neon-purple/30 animate-bounce"
      >
        🛠️
      </button>

      {/* ── Overlay ──────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Sheet ────────────────────────────────────────────── */}
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-50 lg:hidden
          flex flex-col rounded-t-2xl
          dark:bg-dark-card dark:border-t dark:border-dark-border
          light:bg-white light:border-t light:border-gray-200
          shadow-2xl
          transition-transform duration-300
          ${open ? "translate-y-0" : "translate-y-full"}
          max-h-[70vh]
        `}
      >
        {/* ── Handle ────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-3 border-b dark:border-dark-border light:border-gray-200">
          <span className="text-sm font-bold dark:text-neon-purple light:text-amber-600">
            🛠️ UPGRADE SHOP
          </span>
          <button
            onClick={() => setOpen(false)}
            className="text-lg text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* ── List ────────────────────────────────────────────── */}
        <div className="overflow-y-auto p-3 space-y-2">
          {upgrades.map((upgrade) => {
            const maxed =
              upgrade.maxLevel > 0 && upgrade.level >= upgrade.maxLevel;
            const cost = nextCost(upgrade);
            const affordable = resources.hive >= cost && !maxed;

            return (
              <button
                key={upgrade.id}
                disabled={!affordable}
                onClick={() => {
                  const ok = buyUpgrade(upgrade.id);
                  if (ok) onUpgrade?.();
                }}
                className={`
                  w-full flex items-center gap-3 p-3 rounded-xl text-left
                  transition-all duration-200
                  ${
                    affordable
                      ? "dark:bg-dark-card-hover dark:border dark:border-neon-green/20 light:bg-gray-50 light:border light:border-emerald-200"
                      : "opacity-40 cursor-not-allowed"
                  }
                `}
              >
                <span className="text-2xl">{upgrade.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold dark:text-white light:text-gray-800">
                      {upgrade.name}
                    </span>
                    <span className="text-xs dark:text-neon-cyan light:text-amber-600 font-mono">
                      Lv.{upgrade.level}
                    </span>
                  </div>
                  <p className="text-xs dark:text-gray-400 light:text-gray-500 mt-0.5">
                    {upgrade.description}
                  </p>
                  <span className="text-xs dark:text-neon-green/80 light:text-emerald-600">
                    {maxed ? "⭐ MAXED" : `${fmt(cost)} $HIVE`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
