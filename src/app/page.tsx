"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import TabNav from "@/components/TabNav";
import type { Tab } from "@/components/TabNav";
import TapArea from "@/components/TapArea";
import ResourceCounter from "@/components/ResourceCounter";
import UpgradePanel from "@/components/UpgradePanel";
import MobileUpgradeSheet from "@/components/MobileUpgradeSheet";
import IdleEarnings from "@/components/IdleEarnings";
import Navbar from "@/components/Navbar";
import ClaimButton from "@/components/ClaimButton";
import OnChainBalance from "@/components/OnChainBalance";
import NFTRigsPanel from "@/components/NFTRigsPanel";
import StakingDashboard from "@/components/StakingDashboard";
import LeaderboardPanel from "@/components/LeaderboardPanel";
import ProfilePanel from "@/components/ProfilePanel";
import MarketplaceStub from "@/components/MarketplaceStub";
import { useConfetti } from "@/components/Confetti";
import { useSound } from "@/components/SoundManager";
import { toast } from "sonner";

export default function Home() {
  const hydrate = useGameStore((s) => s.hydrate);
  const tick = useGameStore((s) => s.tick);
  const checkDailyLogin = useGameStore((s) => s.checkDailyLogin);
  const theme = useThemeStore((s) => s.theme);

  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [balanceRefreshKey, setBalanceRefreshKey] = useState(0);
  const [showMarket, setShowMarket] = useState(false);
  const hydrated = useRef(false);

  const { burst: confettiBurst, confettiEl } = useConfetti();
  const sound = useSound();

  const handleClaimSuccess = useCallback(() => {
    setBalanceRefreshKey((k) => k + 1);
    confettiBurst(40);
    sound.playClaim();
  }, [confettiBurst, sound]);

  /* Hydrate */
  useEffect(() => {
    if (!hydrated.current) {
      hydrate();
      hydrated.current = true;
      // Check daily login after a short delay
      setTimeout(() => checkDailyLogin(), 500);
    }
  }, [hydrate, checkDailyLogin]);

  /* Tick */
  useEffect(() => {
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [tick]);

  const isLight = theme === "light";

  return (
    <>
      {confettiEl}
      <IdleEarnings />

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className={`absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl ${isLight ? "bg-amber-200/30" : "bg-neon-purple/5"}`} />
        <div className={`absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl ${isLight ? "bg-emerald-200/30" : "bg-neon-green/5"}`} />
      </div>

      {/* Navbar */}
      <Navbar />

      {/* Tabs */}
      <div className="sticky top-0 z-30">
        <TabNav active={activeTab} onChange={setActiveTab} />
      </div>

      {/* Tab content */}
      <main className="flex-1 flex flex-col items-center px-4 pt-4 pb-24 lg:pb-8">
        {activeTab === "home" && (
          <>
            <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 w-full">
              <section className="flex flex-col items-center gap-5 pt-2">
                <ResourceCounter />
                <OnChainBalance refreshKey={balanceRefreshKey} />
                <TapArea onTap={sound.playTap} />
                <ClaimButton onClaimSuccess={handleClaimSuccess} />
              </section>
              <section className="w-full max-w-sm lg:pt-2">
                <UpgradePanel onUpgrade={sound.playUpgrade} />
              </section>
              <MobileUpgradeSheet onUpgrade={sound.playUpgrade} />
            </div>
            {/* Quick links */}
            <div className="mt-6 flex items-center gap-3">
              <button onClick={() => setActiveTab("rigs")} className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                isLight ? "border-gray-200 text-gray-600 hover:bg-gray-50" : "border-dark-border text-gray-400 hover:bg-dark-card"
              }`}>
                🛠️ View Rigs
              </button>
              <button onClick={() => setShowMarket(!showMarket)} className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                isLight ? "border-gray-200 text-gray-600 hover:bg-gray-50" : "border-dark-border text-gray-400 hover:bg-dark-card"
              }`}>
                🛒 Market
              </button>
            </div>
            {showMarket && <div className="mt-4 w-full"><MarketplaceStub /></div>}
          </>
        )}

        {activeTab === "rigs" && <NFTRigsPanel onMint={confettiBurst} onUpgrade={sound.playUpgrade} />}
        {activeTab === "stake" && <StakingDashboard onStake={confettiBurst} />}
        {activeTab === "leaderboard" && <LeaderboardPanel />}
        {activeTab === "profile" && <ProfilePanel />}
      </main>

      {/* Footer */}
      <footer className={`text-center text-[10px] pb-4 select-none space-x-4 ${isLight ? "text-gray-400" : "text-gray-600"}`}>
        <span>Crypto Hive Miner &bull; Play-to-Earn on Solana</span>
        <a href="https://github.com/buildveloper/crypto-hive-miner" target="_blank" rel="noopener noreferrer" className="hover:text-neon-green transition-colors">GitHub</a>
        <a href="#" className="hover:text-neon-cyan transition-colors">Twitter/X</a>
        <a href="#" className="hover:text-neon-purple transition-colors">Docs</a>
      </footer>
    </>
  );
}
