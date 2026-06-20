"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import { ACHIEVEMENTS, STREAK_REWARDS } from "@/config/achievements";
import { useWallet } from "@solana/wallet-adapter-react";
import { useCallback } from "react";
import { toast } from "sonner";

function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  for (const x of [{ t: 1e12, s: "T" }, { t: 1e9, s: "B" }, { t: 1e6, s: "M" }, { t: 1e3, s: "K" }])
    if (n >= x.t) return (n / x.t).toFixed(1).replace(/\.0$/, "") + x.s;
  return Math.floor(n).toLocaleString();
}

export default function ProfilePanel() {
  const { publicKey } = useWallet();
  const store = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const {
    totalEarned, totalTaps, stakedHive, inventory, burnedHive,
    claimedHive, dailyStreak, referral, resources,
    applyReferral, generateReferralLink, checkDailyLogin,
  } = store;

  const handleDailyLogin = useCallback(() => {
    checkDailyLogin();
    toast.success("Daily login claimed!", {
      description: `Streak: ${dailyStreak.current + 1} days`,
    });
  }, [checkDailyLogin, dailyStreak.current]);

  const handleCopyReferral = useCallback(() => {
    const link = generateReferralLink();
    navigator.clipboard.writeText(link);
    toast.success("Referral link copied!");
  }, [generateReferralLink]);

  const nextStreakRewardEntry = Object.entries(STREAK_REWARDS)
    .find(([day]) => parseInt(day) > dailyStreak.current);
  const nextStreakReward = nextStreakRewardEntry
    ? { day: parseInt(nextStreakRewardEntry[0]), amount: nextStreakRewardEntry[1] }
    : null;

  // Calculate progress for each achievement
  const progressMap = {
    totalTaps, upgradesPurchased: store.upgrades.reduce((s, u) => s + u.level, 0),
    upgradesMaxed: store.upgrades.filter((u) => u.maxLevel > 0 && u.level >= u.maxLevel).length,
    nftsMinted: inventory.length, nftsOwned: inventory.length,
    hiveStaked: stakedHive, hiveClaimed: claimedHive,
    dailyStreak: dailyStreak.current, referralsMade: referral.count,
  };

  const completed = ACHIEVEMENTS.filter((a) => (progressMap[a.track] ?? 0) >= a.target).length;

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* ── Wallet info ────────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <p className={`text-xs ${isLight ? "text-gray-500" : "text-gray-400"}`}>Wallet</p>
        <p className={`text-sm font-mono mt-0.5 ${isLight ? "text-gray-800" : "text-white"}`}>
          {publicKey ? `${publicKey.toBase58().slice(0, 6)}..${publicKey.toBase58().slice(-4)}` : "Not connected"}
        </p>
      </div>

      {/* ── Daily Streak ──────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-semibold ${isLight ? "text-gray-800" : "text-white"}`}>
              🔥 Daily Streak
            </p>
            <p className={`text-2xl font-bold ${isLight ? "text-orange-600" : "text-orange-400"}`}>
              {dailyStreak.current} days
            </p>
            {nextStreakReward && (
              <p className={`text-xs mt-0.5 ${isLight ? "text-gray-400" : "text-gray-500"}`}>
                Next reward at {nextStreakReward.day} days: +{fmt(nextStreakReward.amount)} HIVE
              </p>
            )}
          </div>
          <button
            onClick={handleDailyLogin}
            disabled={dailyStreak.claimedToday}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              dailyStreak.claimedToday
                ? "opacity-40 cursor-not-allowed"
                : isLight ? "bg-orange-500 text-white hover:bg-orange-600" : "bg-orange-500/20 text-orange-400 border border-orange-400/30 hover:bg-orange-500/30"
            }`}
          >
            {dailyStreak.claimedToday ? "✅ Claimed" : "Claim Daily"}
          </button>
        </div>
      </div>

      {/* ── Referrals ─────────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <p className={`text-sm font-semibold ${isLight ? "text-gray-800" : "text-white"}`}>📨 Referrals</p>
        <p className={`text-xs mt-0.5 ${isLight ? "text-gray-500" : "text-gray-400"}`}>
          Share your link &mdash; both you and your friend get {fmt(50)} HIVE!
        </p>
        <div className="flex items-center gap-2 mt-2">
          <input
            readOnly
            value={referral.code ? generateReferralLink() : "Connect wallet to generate"}
            className={`flex-1 px-3 py-2 rounded-lg text-xs border outline-none ${
              isLight ? "bg-gray-50 border-gray-200 text-gray-600" : "bg-dark-card-hover border-dark-border text-gray-400"
            }`}
          />
          <button
            onClick={handleCopyReferral}
            disabled={!referral.code}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              isLight ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-neon-green/20 text-neon-green border border-neon-green/40 hover:bg-neon-green/30"
            } ${!referral.code ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            Copy
          </button>
        </div>
        {referral.count > 0 && (
          <p className={`text-xs mt-1 ${isLight ? "text-gray-400" : "text-gray-500"}`}>
            {referral.count} referral{referral.count !== 1 ? "s" : ""} &middot; +{fmt(referral.bonusEarned)} bonus HIVE
          </p>
        )}
      </div>

      {/* ── Achievements ──────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <div className="flex items-center justify-between mb-3">
          <p className={`text-sm font-semibold ${isLight ? "text-gray-800" : "text-white"}`}>🏅 Achievements</p>
          <span className={`text-xs ${isLight ? "text-gray-400" : "text-gray-500"}`}>
            {completed}/{ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const current = (progressMap[a.track] ?? 0);
            const done = current >= a.target;
            const pct = Math.min(1, current / a.target);
            return (
              <div
                key={a.id}
                className={`rounded-lg border p-2 transition-all ${done
                  ? isLight ? "border-emerald-200 bg-emerald-50/50" : "border-neon-green/20 bg-neon-green/5"
                  : isLight ? "border-gray-100 bg-gray-50" : "border-dark-border"
                } ${done ? "" : "opacity-60"}`}
              >
                <div className="flex items-center gap-1.5">
                  <span>{done ? "✅" : a.icon}</span>
                  <span className={`text-[10px] font-semibold ${isLight ? "text-gray-700" : "text-gray-300"}`}>{a.name}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-gray-700/30 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${done ? "bg-neon-green" : "bg-amber-500"}`}
                    style={{ width: `${pct * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
