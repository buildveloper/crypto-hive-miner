"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import { RARITY_CONFIGS, RIG_TEMPLATES } from "@/config/nfts";
import type { NFTRig } from "@/types/nfts";
import { useState } from "react";
import { toast } from "sonner";

function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  for (const x of [{ t: 1e12, s: "T" }, { t: 1e9, s: "B" }, { t: 1e6, s: "M" }, { t: 1e3, s: "K" }])
    if (n >= x.t) return (n / x.t).toFixed(1).replace(/\.0$/, "") + x.s;
  return Math.floor(n).toLocaleString();
}

interface NFTRigsPanelProps {
  /** Called when an NFT is minted. */
  onMint?: (count?: number) => void;
  /** Called when a rig is upgraded. */
  onUpgrade?: () => void;
}

export default function NFTRigsPanel({ onMint, onUpgrade }: NFTRigsPanelProps) {
  const { inventory, resources, mintNFT, equipNFT, unequipNFT, upgradeNFT } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const [tab, setTab] = useState<"inventory" | "mint">("inventory");

  const equipped = inventory.filter((r) => r.equipped).length;

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* ── Tab toggle ────────────────────────────────────────── */}
      <div className={`flex rounded-xl border p-0.5 ${isLight ? "border-gray-200 bg-gray-100" : "border-dark-border bg-dark-card"}`}>
        {(["inventory", "mint"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              tab === t
                ? isLight ? "bg-white text-emerald-700 shadow-sm" : "bg-dark-card-hover text-neon-green"
                : isLight ? "text-gray-500" : "text-gray-400"
            }`}
          >
            {t === "inventory" ? `📦 Owned (${inventory.length})` : "🏭 Mint New"}
          </button>
        ))}
      </div>

      {tab === "inventory" ? (
        /* ── Inventory ─────────────────────────────────────── */
        inventory.length === 0 ? (
          <div className={`text-center py-12 text-sm ${isLight ? "text-gray-400" : "text-gray-500"}`}>
            <p className="text-4xl mb-2">📦</p>
            <p>No rigs yet. Mint your first one!</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {inventory.map((rig) => (
              <RigCard key={rig.id} rig={rig} isLight={isLight} equipped={equipped} onUpgrade={onUpgrade} />
            ))}
          </div>
        )
      ) : (
        /* ── Mint shop ─────────────────────────────────────── */
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {RIG_TEMPLATES.map((t) => {
            const rc = RARITY_CONFIGS[t.rarity];
            const affordable = resources.hive >= rc.cost;
            return (
              <button
                key={t.id}
                disabled={!affordable}
                onClick={() => {
                  const ok = mintNFT(t.id);
                  if (ok) { toast.success(`${t.name} minted!`, { description: `${t.rarity} rig added to your inventory.` }); onMint?.(30); }
                  else toast.error("Not enough $HIVE");
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                  affordable
                    ? isLight ? "bg-white border border-gray-200 hover:border-emerald-300" : "bg-dark-card border border-dark-border hover:border-neon-green/40"
                    : "opacity-40 cursor-not-allowed"
                }`}
              >
                <span className="text-2xl">{t.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${isLight ? "text-gray-800" : "text-white"}`}>{t.name}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getRarityBadge(t.rarity, isLight)}`}>{t.rarity}</span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isLight ? "text-gray-500" : "text-gray-400"}`}>{t.description}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px]">
                    <span className={rc.color}>🔥 +{rc.passiveBonus}/s</span>
                    <span className={rc.color}>✖{rc.tapMultiplier}x tap</span>
                    <span className={rc.color}>⚡ {Math.round(rc.critChance * 100)}% crit</span>
                  </div>
                  <span className={`text-xs font-bold ${isLight ? "text-emerald-600" : "text-neon-green"}`}>
                    {fmt(rc.cost)} $HIVE
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Individual rig card with equip/upgrade ────────────────────── */
function RigCard({ rig, isLight, equipped, onUpgrade }: { rig: NFTRig; isLight: boolean; equipped: number; onUpgrade?: () => void }) {
  const { equipNFT, unequipNFT, upgradeNFT, resources } = useGameStore();
  const rc = RARITY_CONFIGS[rig.rarity];

  const upgradeCost = Math.floor(rc.upgradeCostPerLevel * Math.pow(rig.level + 1, 1.2));
  const maxed = rig.level >= rc.maxLevel;
  const canUpgrade = !maxed && resources.hive >= upgradeCost;
  const canEquip = !rig.equipped && equipped < 3;

  const stats = `+${rc.passiveBonus * (1 + (rig.level - 1) * 0.15)}/s · ✖${rc.tapMultiplier}x · ${Math.round(rc.critChance * 100)}% crit`;

  return (
    <div
      className={`relative rounded-xl border p-3 transition-all ${
        rig.equipped
          ? isLight ? "border-emerald-300 bg-emerald-50/50 shadow-[0_0_12px_rgba(5,150,105,0.15)]" : "border-neon-green/40 bg-neon-green/5 shadow-[0_0_15px_rgba(57,255,20,0.12)]"
          : isLight ? "border-gray-200 bg-white" : "border-dark-border bg-dark-card"
      }`}
    >
      {/* Rarity glow */}
      {rig.equipped && (
        <div
          className="absolute inset-0 rounded-xl pointer-events-none opacity-20"
          style={{ boxShadow: `inset 0 0 30px ${rc.glowColor}` }}
        />
      )}

      <div className="flex items-start gap-3 relative z-10">
        <span className="text-2xl">{rig.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold ${isLight ? "text-gray-800" : "text-white"}`}>{rig.name}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getRarityBadge(rig.rarity, isLight)}`}>{rig.rarity}</span>
            </div>
            <span className={`text-xs font-mono ${rc.color}`}>Lv.{rig.level}</span>
          </div>
          <p className={`text-[10px] mt-0.5 ${isLight ? "text-gray-500" : "text-gray-400"}`}>{stats}</p>

          <div className="flex items-center gap-2 mt-2">
            {rig.equipped ? (
              <button onClick={() => unequipNFT(rig.id)} className="text-[10px] px-2 py-1 rounded-lg border border-red-400/30 text-red-400 hover:bg-red-500/10">
                Unequip
              </button>
            ) : (
              <button
                onClick={() => { if (canEquip) equipNFT(rig.id); }}
                disabled={!canEquip}
                className={`text-[10px] px-2 py-1 rounded-lg border transition-colors ${
                  canEquip
                    ? isLight ? "border-emerald-300 text-emerald-600 hover:bg-emerald-50" : "border-neon-green/30 text-neon-green hover:bg-neon-green/10"
                    : "border-gray-600 text-gray-500 cursor-not-allowed"
                }`}
              >
                {equipped >= 3 && !rig.equipped ? "Slots full" : "Equip"}
              </button>
            )}

            {!maxed && (
              <button
                onClick={() => { const ok = upgradeNFT(rig.id); if (ok) { toast.success(`${rig.name} upgraded to Lv.${rig.level + 1}!`); onUpgrade?.(); } }}
                disabled={!canUpgrade}
                className={`text-[10px] px-2 py-1 rounded-lg border transition-colors ${
                  canUpgrade
                    ? isLight ? "border-amber-300 text-amber-600 hover:bg-amber-50" : "border-amber-400/30 text-amber-400 hover:bg-amber-500/10"
                    : "border-gray-600 text-gray-500 cursor-not-allowed"
                }`}
              >
                ⬆ {fmt(upgradeCost)}
              </button>
            )}

            {maxed && <span className="text-[10px] text-amber-400">⭐ MAXED</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function getRarityBadge(rarity: string, isLight: boolean): string {
  const m: Record<string, string> = {
    Common: isLight ? "bg-emerald-100 text-emerald-700" : "bg-emerald-500/10 text-emerald-400",
    Rare: isLight ? "bg-blue-100 text-blue-700" : "bg-blue-500/10 text-blue-400",
    Epic: isLight ? "bg-purple-100 text-purple-700" : "bg-purple-500/10 text-purple-400",
    Legendary: isLight ? "bg-amber-100 text-amber-700" : "bg-amber-500/10 text-amber-400",
  };
  return m[rarity] ?? "";
}
