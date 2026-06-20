/** An achievement definition. */
export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  /** How many steps needed to complete. */
  target: number;
  /** Which stat to track. */
  track: keyof AchievementProgress;
}

/** Per-achievement progress (stored in GameState). */
export interface AchievementProgress {
  totalTaps: number;
  upgradesPurchased: number;
  upgradesMaxed: number;
  nftsMinted: number;
  nftsOwned: number;
  hiveStaked: number;
  hiveClaimed: number;
  dailyStreak: number;
  referralsMade: number;
}

/** A player's daily streak info. */
export interface DailyStreak {
  current: number;
  lastLoginDay: number; // unix day (Math.floor(Date.now() / 86400000))
  claimedToday: boolean;
}

/** Referral info. */
export interface ReferralState {
  /** Unique referral code (derived from wallet). */
  code: string;
  /** How many people used this code. */
  count: number;
  /** Total bonus HIVE earned from referrals. */
  bonusEarned: number;
}

/** A mock leaderboard entry. */
export interface LeaderboardEntry {
  rank: number;
  name: string;
  address: string;
  hivePower: number;
  totalEarned: number;
  stakedHive: number;
  nftScore: number;
}
