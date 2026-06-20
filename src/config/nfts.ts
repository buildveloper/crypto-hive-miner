import type { RarityConfig, RigTemplate } from "@/types/nfts";

/**
 * NFT Rarity configurations.
 * Higher rarity = bigger bonuses, higher mint cost, more burn.
 *
 * Token sinks: a percentage of mint/upgrade cost is burned (removed from supply).
 */
export const RARITY_CONFIGS: Record<string, RarityConfig> = {
  Common: {
    name: "Common",
    color: "text-emerald-400",
    glowColor: "rgba(52,211,153,0.4)",
    cost: 100,
    burnPercent: 20,
    passiveBonus: 1,
    tapMultiplier: 1.1,
    critChance: 0.02,
    critMultiplier: 2,
    maxLevel: 5,
    upgradeCostPerLevel: 50,
    upgradeBurnPercent: 15,
  },
  Rare: {
    name: "Rare",
    color: "text-blue-400",
    glowColor: "rgba(96,165,250,0.5)",
    cost: 500,
    burnPercent: 25,
    passiveBonus: 4,
    tapMultiplier: 1.3,
    critChance: 0.05,
    critMultiplier: 3,
    maxLevel: 8,
    upgradeCostPerLevel: 250,
    upgradeBurnPercent: 20,
  },
  Epic: {
    name: "Epic",
    color: "text-purple-400",
    glowColor: "rgba(192,132,252,0.5)",
    cost: 2_500,
    burnPercent: 30,
    passiveBonus: 15,
    tapMultiplier: 1.6,
    critChance: 0.08,
    critMultiplier: 4,
    maxLevel: 10,
    upgradeCostPerLevel: 1_000,
    upgradeBurnPercent: 25,
  },
  Legendary: {
    name: "Legendary",
    color: "text-amber-400",
    glowColor: "rgba(251,191,36,0.6)",
    cost: 10_000,
    burnPercent: 35,
    passiveBonus: 50,
    tapMultiplier: 2.5,
    critChance: 0.15,
    critMultiplier: 6,
    maxLevel: 15,
    upgradeCostPerLevel: 5_000,
    upgradeBurnPercent: 30,
  },
};

/**
 * Rig templates – what players can mint.
 * Each template maps to a rarity tier and has a unique name/icon.
 */
export const RIG_TEMPLATES: RigTemplate[] = [
  {
    id: "miner-drone-nft",
    name: "Miner Drone",
    icon: "🤖",
    rarity: "Common",
    description: "An autonomous harvesting drone.",
  },
  {
    id: "hive-extractor",
    name: "Hive Extractor",
    icon: "⚙️",
    rarity: "Common",
    description: "Extracts raw HIVE from the core.",
  },
  {
    id: "queen-chamber",
    name: "Queen Chamber",
    icon: "👑",
    rarity: "Rare",
    description: "Royal chamber boosting colony morale.",
  },
  {
    id: "crystal-resonator",
    name: "Crystal Resonator",
    icon: "💎",
    rarity: "Rare",
    description: "Resonates with the hive for bonus yield.",
  },
  {
    id: "plasma-rig",
    name: "Plasma Rig",
    icon: "⚡",
    rarity: "Epic",
    description: "Advanced plasma mining technology.",
  },
  {
    id: "void-harvester",
    name: "Void Harvester",
    icon: "🕳️",
    rarity: "Epic",
    description: "Harvests from dimensional rifts.",
  },
  {
    id: "omni-core",
    name: "Omni Core",
    icon: "🔮",
    rarity: "Legendary",
    description: "The ultimate mining core. Unmatched power.",
  },
  {
    id: "phoenix-rig",
    name: "Phoenix Rig",
    icon: "🔥",
    rarity: "Legendary",
    description: "Rises stronger after every upgrade.",
  },
];
