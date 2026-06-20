import { create } from "zustand";
import type { GameState, Upgrade } from "@/types/game";
import type { NFTRig } from "@/types/nfts";
import type { StakePosition } from "@/types/staking";
import { RARITY_CONFIGS, RIG_TEMPLATES } from "@/config/nfts";
import { STAKE_POOLS } from "@/config/staking";
import { ACHIEVEMENTS, STREAK_REWARDS, REFERRAL_BONUS } from "@/config/achievements";
import type { AchievementProgress, DailyStreak, ReferralState } from "@/types/achievements";

// ─── Default upgrades ───────────────────────────────────────────────
const DEFAULT_UPGRADES: Upgrade[] = [
  { id: "miner-drone", name: "Miner Drone", description: "An autonomous drone that hums around the hive collecting pollen.", icon: "🤖", baseCost: 10, type: "passive", effectPerLevel: 0.5, level: 0, maxLevel: 50 },
  { id: "queen-bee", name: "Queen Bee", description: "Her royal presence boosts the entire colony's efficiency.", icon: "👑", baseCost: 50, type: "multiplier", effectPerLevel: 0.1, level: 0, maxLevel: 25 },
  { id: "reinforced-rig", name: "Reinforced Rig", description: "Heavy-duty mining rig that hits harder per tap.", icon: "⛏️", baseCost: 25, type: "click", effectPerLevel: 1, level: 0, maxLevel: 100 },
  { id: "auto-harvester", name: "Auto-Harvester", description: "Automatically taps the hive once per second.", icon: "⚡", baseCost: 100, type: "passive", effectPerLevel: 2, level: 0, maxLevel: 30 },
  { id: "crystal-node", name: "Crystal Node", description: "A resonant crystal that amplifies all nearby harvesters.", icon: "💎", baseCost: 500, type: "multiplier", effectPerLevel: 0.25, level: 0, maxLevel: 15 },
];

// ─── Helpers ────────────────────────────────────────────────────────

function nextCost(upgrade: Upgrade): number {
  return Math.floor(upgrade.baseCost * Math.pow(upgrade.level + 1, 1.15));
}

/** Recalc all derived stats: upgrades + equipped NFT bonuses + staking contribution. */
function recalcFullStats(upgrades: Upgrade[], inventory: NFTRig[], stakedHive: number) {
  let clickPower = 1;
  let passivePerSecond = 0;
  let multiplier = 1;
  let critChance = 0;
  let critMultiplier = 2;

  // Upgrades
  for (const u of upgrades) {
    if (u.level <= 0) continue;
    if (u.type === "click") clickPower += u.effectPerLevel * u.level;
    if (u.type === "passive") passivePerSecond += u.effectPerLevel * u.level;
    if (u.type === "multiplier") multiplier += u.effectPerLevel * u.level;
  }

  // Equipped NFTs
  for (const rig of inventory) {
    if (!rig.equipped) continue;
    const rc = RARITY_CONFIGS[rig.rarity];
    if (!rc) continue;
    const lvlMult = 1 + (rig.level - 1) * 0.15; // +15 % per level
    passivePerSecond += rc.passiveBonus * lvlMult;
    multiplier *= rc.tapMultiplier; // multiplicative
    critChance += rc.critChance;
    critMultiplier = Math.max(critMultiplier, rc.critMultiplier);
  }

  // Staked HIVE contributes 20 % to passive
  passivePerSecond += stakedHive * 0.2;

  // Cap crit chance at 80 %
  critChance = Math.min(critChance, 0.8);

  return { clickPower, passivePerSecond, multiplier, critChance, critMultiplier };
}

function calcOfflineEarnings(lastActiveAt: number, passivePerSecond: number, multiplier: number, maxOfflineSeconds = 7200) {
  const elapsed = Math.min((Date.now() - lastActiveAt) / 1000, maxOfflineSeconds);
  return Math.floor(elapsed * passivePerSecond * multiplier);
}

// ─── Store ──────────────────────────────────────────────────────────

interface GameActions {
  tap: () => void;
  buyUpgrade: (id: string) => boolean;
  tick: () => void;
  hydrate: () => void;
  markClaimed: (amount: number) => void;

  // NFT actions
  mintNFT: (templateId: string) => boolean;
  equipNFT: (id: string) => void;
  unequipNFT: (id: string) => void;
  upgradeNFT: (id: string) => boolean;

  // Staking actions
  stakeHive: (poolId: string, amount: number) => boolean;
  unstakeHive: (positionId: string) => { amount: number; rewards: number } | null;

  // Social actions
  checkDailyLogin: () => void;
  applyReferral: (code: string) => boolean;
  generateReferralLink: () => string;
  checkAchievements: () => void;
}

type GameStore = GameState & GameActions;

const nowDay = Math.floor(Date.now() / 86400000);

const initialState: GameState = {
  resources: { hive: 0 },
  totalEarned: 0,
  claimedHive: 0,
  burnedHive: 0,
  totalTaps: 0,
  clickPower: 1,
  passivePerSecond: 0,
  multiplier: 1,
  critChance: 0,
  critMultiplier: 2,
  upgrades: DEFAULT_UPGRADES,
  inventory: [],
  stakingPositions: [],
  stakedHive: 0,
  achievementProgress: {
    totalTaps: 0, upgradesPurchased: 0, upgradesMaxed: 0,
    nftsMinted: 0, nftsOwned: 0, hiveStaked: 0, hiveClaimed: 0,
    dailyStreak: 0, referralsMade: 0,
  },
  dailyStreak: { current: 0, lastLoginDay: nowDay, claimedToday: false },
  referral: { code: "", count: 0, bonusEarned: 0 },
  lastActiveAt: Date.now(),
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  tap: () => {
    const state = get();
    const isCrit = Math.random() < state.critChance;
    let earned = Math.floor(state.clickPower * state.multiplier);
    if (isCrit) earned = Math.floor(earned * state.critMultiplier);

    set({
      resources: { hive: state.resources.hive + earned },
      totalEarned: state.totalEarned + earned,
      totalTaps: state.totalTaps + 1,
      lastActiveAt: Date.now(),
    });
  },

  buyUpgrade: (id) => {
    const state = get();
    const idx = state.upgrades.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    const u = state.upgrades[idx];
    if (u.maxLevel > 0 && u.level >= u.maxLevel) return false;
    const cost = nextCost(u);
    if (state.resources.hive < cost) return false;

    const updated = [...state.upgrades];
    updated[idx] = { ...u, level: u.level + 1 };
    const stats = recalcFullStats(updated, state.inventory, state.stakedHive);

    set({ resources: { hive: state.resources.hive - cost }, upgrades: updated, ...stats, lastActiveAt: Date.now() });
    return true;
  },

  tick: () => {
    const state = get();
    const earned = Math.floor(state.passivePerSecond * state.multiplier);
    if (earned <= 0) return;
    set({
      resources: { hive: state.resources.hive + earned },
      totalEarned: state.totalEarned + earned,
      lastActiveAt: Date.now(),
    });
  },

  markClaimed: (amount) => set((s) => ({ claimedHive: s.claimedHive + amount })),

  // ── NFT actions ───────────────────────────────────────────────

  mintNFT: (templateId) => {
    const state = get();
    const template = RIG_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return false;

    const rc = RARITY_CONFIGS[template.rarity];
    if (!rc) return false;
    if (state.resources.hive < rc.cost) return false;

    const burn = Math.floor(rc.cost * (rc.burnPercent / 100));
    const costAfterBurn = rc.cost - burn;

    const newRig: NFTRig = {
      id: `nft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: template.id,
      name: template.name,
      icon: template.icon,
      rarity: template.rarity,
      level: 1,
      equipped: false,
      mintedAt: Date.now(),
    };

    const inventory = [...state.inventory, newRig];
    const stats = recalcFullStats(state.upgrades, inventory, state.stakedHive);

    set({
      resources: { hive: state.resources.hive - costAfterBurn },
      burnedHive: state.burnedHive + burn,
      inventory,
      ...stats,
      lastActiveAt: Date.now(),
    });
    return true;
  },

  equipNFT: (id) => {
    const state = get();
    // Max 3 equipped
    const equippedCount = state.inventory.filter((r) => r.equipped).length;
    if (equippedCount >= 3) return;

    const inventory = state.inventory.map((r) => (r.id === id ? { ...r, equipped: true } : r));
    const stats = recalcFullStats(state.upgrades, inventory, state.stakedHive);
    set({ inventory, ...stats });
  },

  unequipNFT: (id) => {
    const state = get();
    const inventory = state.inventory.map((r) => (r.id === id ? { ...r, equipped: false } : r));
    const stats = recalcFullStats(state.upgrades, inventory, state.stakedHive);
    set({ inventory, ...stats });
  },

  upgradeNFT: (id) => {
    const state = get();
    const idx = state.inventory.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    const rig = state.inventory[idx];
    const rc = RARITY_CONFIGS[rig.rarity];
    if (!rc || rig.level >= rc.maxLevel) return false;

    const cost = rc.upgradeCostPerLevel * Math.pow(rig.level + 1, 1.2);
    const flatCost = Math.floor(cost);
    if (state.resources.hive < flatCost) return false;

    const burn = Math.floor(flatCost * (rc.upgradeBurnPercent / 100));
    const costAfterBurn = flatCost - burn;

    const inventory = [...state.inventory];
    inventory[idx] = { ...rig, level: rig.level + 1 };
    const stats = recalcFullStats(state.upgrades, inventory, state.stakedHive);

    set({
      resources: { hive: state.resources.hive - costAfterBurn },
      burnedHive: state.burnedHive + burn,
      inventory,
      ...stats,
      lastActiveAt: Date.now(),
    });
    return true;
  },

  // ── Staking actions ────────────────────────────────────────────

  stakeHive: (poolId, amount) => {
    const state = get();
    const pool = STAKE_POOLS.find((p) => p.id === poolId);
    if (!pool) return false;
    if (amount < pool.minStake) return false;
    if (state.resources.hive < amount) return false;

    const now = Date.now();
    const position: StakePosition = {
      id: `stake-${now}-${Math.random().toString(36).slice(2, 6)}`,
      poolId,
      amount,
      stakedAt: now,
      unlocksAt: now + pool.lockSeconds * 1000,
      rewardsClaimed: false,
    };

    const stakingPositions = [...state.stakingPositions, position];
    const stakedHive = state.stakedHive + amount;
    const stats = recalcFullStats(state.upgrades, state.inventory, stakedHive);

    set({
      resources: { hive: state.resources.hive - amount },
      stakingPositions,
      stakedHive,
      ...stats,
      lastActiveAt: Date.now(),
    });
    return true;
  },

  unstakeHive: (positionId) => {
    const state = get();
    const idx = state.stakingPositions.findIndex((p) => p.id === positionId);
    if (idx === -1) return null;
    const pos = state.stakingPositions[idx];
    const pool = STAKE_POOLS.find((p) => p.id === pos.poolId);
    if (!pool) return null;

    const now = Date.now();
    const elapsed = Math.max(0, now - pos.stakedAt);
    const lockMs = pool.lockSeconds * 1000;
    const fullPeriod = elapsed >= lockMs;

    // Rewards: proportional to time staked, capped at full period
    const ratio = Math.min(elapsed / lockMs, 1);
    const rewards = fullPeriod ? Math.floor(pos.amount * pool.apy) : Math.floor(pos.amount * pool.apy * ratio);

    // Early unstake: forfeit 50% of rewards
    const finalRewards = fullPeriod ? rewards : Math.floor(rewards * 0.5);

    const returned = pos.amount + finalRewards;
    const stakingPositions = state.stakingPositions.filter((_, i) => i !== idx);
    const stakedHive = state.stakedHive - pos.amount;
    const stats = recalcFullStats(state.upgrades, state.inventory, stakedHive);

    set({
      resources: { hive: state.resources.hive + returned },
      stakingPositions,
      stakedHive,
      ...stats,
      lastActiveAt: Date.now(),
    });

    return { amount: pos.amount, rewards: finalRewards };
  },

  // ── Social actions ────────────────────────────────────────────

  checkDailyLogin: () => {
    const state = get();
    const today = Math.floor(Date.now() / 86400000);
    const diff = today - state.dailyStreak.lastLoginDay;

    let newStreak: DailyStreak;
    let bonus = 0;

    if (diff === 0) {
      // Already logged in today
      newStreak = { ...state.dailyStreak, claimedToday: false };
    } else if (diff === 1) {
      // Consecutive day
      const next = state.dailyStreak.current + 1;
      bonus = STREAK_REWARDS[next] ?? 0;
      newStreak = { current: next, lastLoginDay: today, claimedToday: true };
    } else {
      // Streak broken
      newStreak = { current: 1, lastLoginDay: today, claimedToday: true };
    }

    const progress = { ...state.achievementProgress, dailyStreak: newStreak.current };

    set({
      dailyStreak: newStreak,
      achievementProgress: progress,
      resources: bonus > 0 ? { hive: state.resources.hive + bonus } : state.resources,
      lastActiveAt: Date.now(),
    });
  },

  applyReferral: (code) => {
    if (!code || code.length < 4) return false;
    const state = get();
    // Simulate: check code is valid, give bonus
    const bonus = REFERRAL_BONUS;
    const progress = { ...state.achievementProgress, referralsMade: state.achievementProgress.referralsMade + 1 };
    set({
      resources: { hive: state.resources.hive + bonus },
      totalEarned: state.totalEarned + bonus,
      achievementProgress: progress,
      lastActiveAt: Date.now(),
    });
    return true;
  },

  generateReferralLink: () => {
    const state = get();
    let code = state.referral.code;
    if (!code) {
      // Derive from timestamp + random
      code = `HIVE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      set({ referral: { ...state.referral, code } });
    }
    return `https://cryptohiveminer.vercel.app?ref=${code}`;
  },

  checkAchievements: () => {
    const state = get();
    const progress: AchievementProgress = {
      totalTaps: state.totalTaps,
      upgradesPurchased: state.upgrades.reduce((sum, u) => sum + u.level, 0),
      upgradesMaxed: state.upgrades.filter((u) => u.maxLevel > 0 && u.level >= u.maxLevel).length,
      nftsMinted: state.inventory.length,
      nftsOwned: state.inventory.length,
      hiveStaked: state.stakedHive,
      hiveClaimed: state.claimedHive,
      dailyStreak: state.dailyStreak.current,
      referralsMade: state.referral.count,
    };
    set({ achievementProgress: progress });
  },

  hydrate: () => {
    try {
      const raw = localStorage.getItem("crypto-hive-miner");
      if (!raw) return;
      const saved: GameState = JSON.parse(raw);
      const stats = recalcFullStats(saved.upgrades, saved.inventory ?? [], saved.stakedHive ?? 0);
      const offlineBonus = calcOfflineEarnings(
        saved.lastActiveAt ?? Date.now(), stats.passivePerSecond, stats.multiplier,
      );
      const nowDay = Math.floor(Date.now() / 86400000);
      set({
        ...saved,
        ...stats,
        achievementProgress: saved.achievementProgress ?? initialState.achievementProgress,
        dailyStreak: saved.dailyStreak ?? { current: 0, lastLoginDay: nowDay, claimedToday: false },
        referral: saved.referral ?? { code: "", count: 0, bonusEarned: 0 },
        resources: { hive: (saved.resources?.hive ?? 0) + offlineBonus },
        lastActiveAt: Date.now(),
      });
    } catch { /* ignore corrupt saves */ }
  },
}));

// ─── Persistence ────────────────────────────────────────────────────
if (typeof window !== "undefined") {
  setInterval(() => {
    const s = useGameStore.getState();
    const payload: GameState = {
      resources: s.resources, totalEarned: s.totalEarned, claimedHive: s.claimedHive,
      burnedHive: s.burnedHive, totalTaps: s.totalTaps,
      clickPower: s.clickPower, passivePerSecond: s.passivePerSecond,
      multiplier: s.multiplier, critChance: s.critChance, critMultiplier: s.critMultiplier,
      upgrades: s.upgrades, inventory: s.inventory,
      stakingPositions: s.stakingPositions, stakedHive: s.stakedHive,
      achievementProgress: s.achievementProgress, dailyStreak: s.dailyStreak, referral: s.referral,
      lastActiveAt: s.lastActiveAt,
    };
    localStorage.setItem("crypto-hive-miner", JSON.stringify(payload));
  }, 5000);
}

export { nextCost };
export function getClaimableHive(state: Pick<GameState, "totalEarned" | "claimedHive">): number {
  return Math.max(0, Math.floor(state.totalEarned - state.claimedHive));
}
