"use client";

import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import { RARITY_CONFIGS } from "@/config/nfts";
import { useState } from "react";
import { toast } from "sonner";

function fmt(n: number): string {
  if (n < 1_000) return Math.floor(n).toLocaleString();
  for (const x of [{ t: 1e12, s: "T" }, { t: 1e9, s: "B" }, { t: 1e6, s: "M" }, { t: 1e3, s: "K" }])
    if (n >= x.t) return (n / x.t).toFixed(1).replace(/\.0$/, "") + x.s;
  return Math.floor(n).toLocaleString();
}

interface Listing {
  id: string;
  name: string;
  icon: string;
  rarity: string;
  level: number;
  price: number;
  seller: string;
}

const MOCK_LISTINGS: Listing[] = [
  { id: "l1", name: "Miner Drone", icon: "🤖", rarity: "Common", level: 3, price: 250, seller: "CryptoWhale" },
  { id: "l2", name: "Hive Extractor", icon: "⚙️", rarity: "Common", level: 5, price: 400, seller: "HiveQueen" },
  { id: "l3", name: "Queen Chamber", icon: "👑", rarity: "Rare", level: 2, price: 1_200, seller: "SolMiner" },
  { id: "l4", name: "Crystal Resonator", icon: "💎", rarity: "Rare", level: 4, price: 2_500, seller: "BlockBee" },
  { id: "l5", name: "Plasma Rig", icon: "⚡", rarity: "Epic", level: 1, price: 5_000, seller: "RigMaster" },
  { id: "l6", name: "Void Harvester", icon: "🕳️", rarity: "Epic", level: 3, price: 12_000, seller: "HoneyHunter" },
  { id: "l7", name: "Omni Core", icon: "🔮", rarity: "Legendary", level: 2, price: 50_000, seller: "DiamondHands" },
  { id: "l8", name: "Phoenix Rig", icon: "🔥", rarity: "Legendary", level: 1, price: 35_000, seller: "MoonBaker" },
];

export default function MarketplaceStub() {
  const { resources } = useGameStore();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const [buying, setBuying] = useState<string | null>(null);

  const handleBuy = async (listing: Listing) => {
    if (resources.hive < listing.price) {
      toast.error("Not enough $HIVE");
      return;
    }
    setBuying(listing.id);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success(`${listing.name} purchased!`, {
      description: `Paid ${fmt(listing.price)} HIVE. ${listing.rarity} rig added to inventory. (Simulated)`,
    });
    setBuying(null);
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className={`rounded-xl border p-4 text-center ${isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"}`}>
        <p className={`text-sm font-semibold ${isLight ? "text-gray-700" : "text-gray-300"}`}>🛒 NFT Marketplace</p>
        <p className={`text-xs mt-0.5 ${isLight ? "text-gray-400" : "text-gray-500"}`}>
          Buy and sell NFT Rigs. Marketplace is in beta &mdash; transactions are simulated.
        </p>
      </div>

      {/* ── Listings ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
        {MOCK_LISTINGS.map((listing) => {
          const rc = RARITY_CONFIGS[listing.rarity];
          const affordable = resources.hive >= listing.price;
          return (
            <div
              key={listing.id}
              className={`rounded-xl border p-3 transition-all ${
                isLight ? "bg-white border-gray-200" : "bg-dark-card border-dark-border"
              }`}
            >
              <div className="flex items-start gap-2">
                <span className="text-2xl">{listing.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-sm font-semibold ${isLight ? "text-gray-800" : "text-white"}`}>{listing.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${rc?.color ?? ""} ${isLight ? "bg-gray-100" : "bg-dark-card-hover"}`}>
                      {listing.rarity}
                    </span>
                  </div>
                  <p className={`text-[10px] ${isLight ? "text-gray-400" : "text-gray-500"}`}>Lv.{listing.level} &middot; by {listing.seller}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-xs font-bold ${isLight ? "text-emerald-600" : "text-neon-green"}`}>
                      {fmt(listing.price)} HIVE
                    </span>
                    <button
                      onClick={() => handleBuy(listing)}
                      disabled={!affordable || buying === listing.id}
                      className={`text-[10px] px-3 py-1.5 rounded-lg font-bold transition-all ${
                        buying === listing.id
                          ? "opacity-50 cursor-wait"
                          : affordable
                            ? isLight ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-neon-green/20 text-neon-green border border-neon-green/40 hover:bg-neon-green/30"
                            : "opacity-40 cursor-not-allowed"
                      }`}
                    >
                      {buying === listing.id ? "Buying..." : "Buy"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
