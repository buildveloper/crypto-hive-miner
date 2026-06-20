import type { StakePoolConfig } from "@/types/staking";

/**
 * Staking pool configurations.
 *
 * Longer lock periods = higher APY.
 * Staked HIVE still contributes 20% of its value to passive earnings
 * while locked.
 */
export const STAKE_POOLS: StakePoolConfig[] = [
  {
    id: "flex-7",
    name: "Flex Pool",
    lockSeconds: 7 * 24 * 60 * 60, // 7 days
    apy: 0.05, // 5%
    minStake: 50,
    icon: "📆",
    color: "text-emerald-400",
  },
  {
    id: "growth-30",
    name: "Growth Pool",
    lockSeconds: 30 * 24 * 60 * 60, // 30 days
    apy: 0.15, // 15%
    minStake: 200,
    icon: "🌱",
    color: "text-blue-400",
  },
  {
    id: "whale-90",
    name: "Whale Pool",
    lockSeconds: 90 * 24 * 60 * 60, // 90 days
    apy: 0.40, // 40%
    minStake: 1_000,
    icon: "🐋",
    color: "text-purple-400",
  },
];
