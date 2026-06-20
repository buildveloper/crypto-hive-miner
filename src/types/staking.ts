/** A staking pool configuration. */
export interface StakePoolConfig {
  id: string;
  name: string;
  /** Lock period in seconds. */
  lockSeconds: number;
  /** Annual Percentage Yield as a decimal (e.g. 0.05 = 5%). */
  apy: number;
  /** Minimum HIVE to stake. */
  minStake: number;
  /** Icon / emoji. */
  icon: string;
  /** Color for UI. */
  color: string;
}

/** An active stake position. */
export interface StakePosition {
  id: string;
  poolId: string;
  /** Amount of HIVE staked. */
  amount: number;
  /** Timestamp when staked. */
  stakedAt: number;
  /** Timestamp when it unlocks. */
  unlocksAt: number;
  /** Whether rewards have been claimed. */
  rewardsClaimed: boolean;
}
