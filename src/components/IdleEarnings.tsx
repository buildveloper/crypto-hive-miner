"use client";

import { useGameStore } from "@/store/gameStore";
import { useEffect, useState } from "react";
import { useThemeStore } from "@/store/themeStore";

/** Shows a one-time popup when offline earnings are collected on hydrate. */
export default function IdleEarnings() {
  const { lastActiveAt, passivePerSecond, multiplier } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";
  const [show, setShow] = useState(false);
  const [amount, setAmount] = useState(0);

  useEffect(() => {
    if (lastActiveAt <= 0) return;
    const elapsed = Math.min((Date.now() - lastActiveAt) / 1000, 7200);
    if (elapsed < 10) return;
    const earned = Math.floor(elapsed * passivePerSecond * multiplier);
    if (earned <= 0) return;
    setAmount(earned);
    setShow(true);
    const timer = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!show) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 animate-bounce">
      <div
        className={`rounded-xl px-5 py-3 shadow-lg text-center ${
          isLight
            ? "bg-white border border-emerald-200 shadow-emerald-500/10"
            : "bg-dark-card border border-neon-green/40 shadow-lg shadow-neon-green/10"
        }`}
      >
        <p className="text-xs text-gray-400">📥 Offline Earnings</p>
        <p
          className={`text-lg font-bold ${
            isLight ? "text-emerald-600" : "text-neon-green text-shadow-neon"
          }`}
        >
          +{amount.toLocaleString()} $HIVE
        </p>
      </div>
    </div>
  );
}
