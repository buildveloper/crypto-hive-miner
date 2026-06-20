/// <reference types="react" />

import type { NFTRig } from "./nfts";
import type { StakePosition } from "./staking";
import type { AchievementProgress, DailyStreak, ReferralState } from "./achievements";

/** Core resource types for the hive economy. */
export interface Resources {
  /** $HIVE — the main utility token. Earned by tapping and idle mining. */
  hive: number;
}

/** An unlockable upgrade that boosts the player's earnings. */
export interface Upgrade {
  id: string;
  name: string;
  description: string;
  /** Emoji / icon displayed in the shop card. */
  icon: string;
  /** Base cost in $HIVE. Scaled by level^1.15. */
  baseCost: number;
  /** Effect per level:
   *  - "click": adds to tap value
   *  - "passive": adds to idle $HIVE / sec
   *  - "multiplier": multiplies all earnings */
  type: "click" | "passive" | "multiplier";
  /** How much of the stat this upgrade adds per level. */
  effectPerLevel: number;
  /** Current purchased level. */
  level: number;
  /** Max purchasable level (0 = unlimited). */
  maxLevel: number;
}

/** The full snapshot of a player's game. */
export interface GameState {
  resources: Resources;
  /** Total $HIVE earned over the lifetime (never resets). */
  totalEarned: number;
  /** Amount of $HIVE already claimed on-chain. */
  claimedHive: number;
  /** Total $HIVE burned (token sinks). */
  burnedHive: number;
  /** Total taps ever. */
  totalTaps: number;
  /** The raw $HIVE earned per manual tap. */
  clickPower: number;
  /** Raw idle $HIVE per second. */
  passivePerSecond: number;
  /** Global multiplier applied to all earnings. */
  multiplier: number;
  /** Critical tap chance (0–1). */
  critChance: number;
  /** Critical tap multiplier. */
  critMultiplier: number;
  /** List of all upgrades / items in the shop. */
  upgrades: Upgrade[];
  /** Owned NFT Mining Rigs. */
  inventory: NFTRig[];
  /** Active staking positions. */
  stakingPositions: StakePosition[];
  /** Total HIVE currently staked (mirror for quick access). */
  stakedHive: number;
  /** Achievement progress tracker. */
  achievementProgress: AchievementProgress;
  /** Daily login streak data. */
  dailyStreak: DailyStreak;
  /** Referral state. */
  referral: ReferralState;
  /** Timestamp (ms) of the last save or game activity. Used for offline calc. */
  lastActiveAt: number;
}
