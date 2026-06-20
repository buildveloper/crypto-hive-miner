/** Rarity tiers for NFT Mining Rigs. */
export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

export interface RarityConfig {
  name: Rarity;
  color: string;        // Tailwind color class
  glowColor: string;    // CSS glow
  cost: number;         // $HIVE to mint
  burnPercent: number;  // % of cost burned as token sink
  passiveBonus: number; // + HIVE/s
  tapMultiplier: number;// × tap power
  critChance: number;   // 0–1 critical tap chance
  critMultiplier: number;// × on crit
  maxLevel: number;     // max upgrade level
  upgradeCostPerLevel: number; // base cost multiplier for upgrades
  upgradeBurnPercent: number;  // % burned on upgrade
}

/** A player-owned NFT Rig. */
export interface NFTRig {
  id: string;
  templateId: string;
  name: string;
  icon: string;
  rarity: Rarity;
  level: number;
  equipped: boolean;
  mintedAt: number; // timestamp
}

/** Template for a rig type that can be minted. */
export interface RigTemplate {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  description: string;
}
