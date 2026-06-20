"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import { STAKE_POOLS } from "@/config/staking";
import { useState } from "react";
import { toast } from "sonner";

function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  for (const x of [{ t: 1e12, s: "T" }, { t: 1e9, s: "B" }, { t: 1e6, s: "M" }, { t: 1e3, s: "K" }])
    if (n >= x.t) return (n / x.t).toFixed(1).replace(/\.0$/, "") + x.s;
  return Math.floor(n).toLocaleString();
}

interface StakingDashboardProps {
  /** Called when HIVE is staked. */
  onStake?: (count?: number) => void;
}

export default function StakingDashboard({ onStake }: StakingDashboardProps) {
  const { resources, stakingPositions, stakedHive, stakeHive, unstakeHive } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const [selectedPool, setSelectedPool] = useState<string | null>(null);
  const [stakeAmount, setStakeAmount] = useState("");

  const now = Date.now();

  const handleStake = () => {
    if (!selectedPool) return;
    const amt = parseInt(stakeAmount, 10);
    if (isNaN(amt) || amt <= 0) { toast.error("Enter a valid amount"); return; }
    const pool = STAKE_POOLS.find((p) => p.id === selectedPool);
    if (!pool) return;
    if (amt < pool.minStake) { toast.error(`Minimum stake: ${pool.minStake} HIVE`); return; }
    if (amt > resources.hive) { toast.error("Not enough $HIVE"); return; }

    const ok = stakeHive(selectedPool, amt);
    if (ok) {
      toast.success(`${fmt(amt)} HIVE staked!`, { description: `${pool.name} — rewards start accruing.` });
      onStake?.(20);
      setStakeAmount("");
      setSelectedPool(null);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* ── Overview ──────────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 flex items-center justify-between ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <div>
          <p className={`text-xs ${isLight ? "text-gray-500" : "text-gray-400"}`}>Total Staked</p>
          <p className={`text-2xl font-bold ${isLight ? "text-emerald-700" : "text-neon-green"}`}>{fmt(stakedHive)}</p>
        </div>
        <div className="text-right">
          <p className={`text-xs ${isLight ? "text-gray-500" : "text-gray-400"}`}>Active Positions</p>
          <p className={`text-2xl font-bold ${isLight ? "text-gray-800" : "text-white"}`}>{stakingPositions.length}</p>
        </div>
      </div>

      {/* ── Active stakes ─────────────────────────────────────── */}
      {stakingPositions.length > 0 && (
        <div className="space-y-2">
          <p className={`text-xs font-semibold ${isLight ? "text-gray-600" : "text-gray-300"}`}>Your Stakes</p>
          {stakingPositions.map((pos) => {
            const pool = STAKE_POOLS.find((p) => p.id === pos.poolId);
            if (!pool) return null;
            const unlocked = now >= pos.unlocksAt;
            const elapsed = Math.max(0, now - pos.stakedAt);
            const ratio = Math.min(elapsed / (pool.lockSeconds * 1000), 1);
            const rewards = Math.floor(pos.amount * pool.apy * ratio);

            return (
              <div key={pos.id} className={`rounded-xl border p-3 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{pool.icon}</span>
                    <span className={`text-sm font-semibold ${isLight ? "text-gray-800" : "text-white"}`}>{pool.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      const result = unstakeHive(pos.id);
                      if (result) {
                        const label = unlocked ? "Unstaked with full rewards" : "Early unstake (50% rewards)";
                        toast.success(`+${fmt(result.amount + result.rewards)} HIVE`, { description: label });
                      }
                    }}
                    className={`text-[10px] px-2 py-1 rounded-lg border transition-colors ${
                      unlocked
                        ? isLight ? "border-emerald-300 text-emerald-600 hover:bg-emerald-50" : "border-neon-green/30 text-neon-green hover:bg-neon-green/10"
                        : isLight ? "border-red-300 text-red-500 hover:bg-red-50" : "border-red-400/30 text-red-400 hover:bg-red-500/10"
                    }`}
                  >
                    {unlocked ? "Claim" : "Early Exit"}
                  </button>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs">
                  <span className={pool.color}>{fmt(pos.amount)} HIVE</span>
                  <span className={`${isLight ? "text-gray-400" : "text-gray-500"}`}>
                    {unlocked ? "✅ Unlocked" : `🔒 ${Math.ceil((pos.unlocksAt - now) / 86400000)}d left`}
                  </span>
                  <span className={isLight ? "text-amber-600" : "text-amber-400"}>+{fmt(rewards)} rewards</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Stake form ────────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <p className={`text-xs font-semibold mb-3 ${isLight ? "text-gray-700" : "text-gray-300"}`}>New Stake</p>

        <div className="grid grid-cols-3 gap-2 mb-3">
          {STAKE_POOLS.map((pool) => (
            <button
              key={pool.id}
              onClick={() => setSelectedPool(pool.id)}
              className={`rounded-lg border p-2 text-center transition-all ${
                selectedPool === pool.id
                  ? isLight ? "border-emerald-400 bg-emerald-50" : "border-neon-green/40 bg-neon-green/10"
                  : isLight ? "border-gray-200 hover:border-gray-300" : "border-dark-border hover:border-gray-600"
              }`}
            >
              <span className="text-lg">{pool.icon}</span>
              <p className={`text-[9px] font-semibold mt-0.5 ${isLight ? "text-gray-700" : "text-gray-300"}`}>{pool.name}</p>
              <p className={`text-[9px] ${pool.color}`}>{(pool.apy * 100).toFixed(0)}% APY</p>
              <p className={`text-[8px] ${isLight ? "text-gray-400" : "text-gray-500"}`}>{pool.lockSeconds / 86400}d lock</p>
            </button>
          ))}
        </div>

        {selectedPool && (
          <>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                placeholder={`Min ${STAKE_POOLS.find((p) => p.id === selectedPool)?.minStake ?? 0} HIVE`}
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm border outline-none ${
                  isLight ? "bg-gray-50 border-gray-200 text-gray-800" : "bg-dark-card-hover border-dark-border text-white"
                }`}
              />
              <button
                onClick={handleStake}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  isLight ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-neon-green/20 text-neon-green border border-neon-green/40 hover:bg-neon-green/30"
                }`}
              >
                Stake
              </button>
            </div>
            <p className={`text-[10px] mt-1 ${isLight ? "text-gray-400" : "text-gray-500"}`}>
              Balance: {fmt(resources.hive)} HIVE &middot; 20% of staked HIVE contributes to passive earnings
            </p>
          </>
        )}
      </div>
    </div>
  );
}
