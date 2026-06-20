import type { AchievementDef } from "@/types/achievements";

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-tap", name: "First Harvest", description: "Tap the hive for the first time.", icon: "👆", target: 1, track: "totalTaps" },
  { id: "taps-100", name: "Dedicated Miner", description: "Tap 100 times.", icon: "⛏️", target: 100, track: "totalTaps" },
  { id: "taps-1k", name: "Hard Worker", description: "Tap 1,000 times.", icon: "💪", target: 1_000, track: "totalTaps" },
  { id: "taps-10k", name: "Hive Champion", description: "Tap 10,000 times.", icon: "🏆", target: 10_000, track: "totalTaps" },
  { id: "first-upgrade", name: "First Upgrade", description: "Buy your first upgrade.", icon: "🛠️", target: 1, track: "upgradesPurchased" },
  { id: "max-upgrade", name: "Fully Loaded", description: "Max out any upgrade.", icon: "⭐", target: 1, track: "upgradesMaxed" },
  { id: "first-nft", name: "Rig Owner", description: "Mint your first NFT Rig.", icon: "🤖", target: 1, track: "nftsMinted" },
  { id: "nfts-5", name: "Fleet Commander", description: "Own 5 NFT Rigs.", icon: "🚀", target: 5, track: "nftsOwned" },
  { id: "first-stake", name: "First Stake", description: "Stake HIVE for the first time.", icon: "🏦", target: 1, track: "hiveStaked" },
  { id: "stake-1k", name: "Whale Apprentice", description: "Stake 1,000 HIVE.", icon: "🐋", target: 1_000, track: "hiveStaked" },
  { id: "first-claim", name: "On-Chain Pioneer", description: "Claim $HIVE to your wallet.", icon: "💰", target: 1, track: "hiveClaimed" },
  { id: "streak-3", name: "Loyal Miner", description: "3-day login streak.", icon: "🔥", target: 3, track: "dailyStreak" },
  { id: "streak-7", name: "Devoted", description: "7-day login streak.", icon: "💎", target: 7, track: "dailyStreak" },
  { id: "streak-30", name: "Hive Legend", description: "30-day login streak.", icon: "👑", target: 30, track: "dailyStreak" },
];

/** Daily streak rewards (consecutive days → bonus HIVE). */
export const STREAK_REWARDS: Record<number, number> = {
  1: 10,
  3: 50,
  7: 200,
  14: 500,
  30: 2000,
};

/** Referral bonus: both parties get this much HIVE on first claim. */
export const REFERRAL_BONUS = 50;
