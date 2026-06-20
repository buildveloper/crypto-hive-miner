"use client";

import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { useEffect, useState, useCallback } from "react";
import { getHiveBalance } from "@/utils/solana";
import { useThemeStore } from "@/store/themeStore";

/**
 * Displays the user's on-chain $HIVE token balance.
 * Auto-refreshes after claiming or wallet change.
 */
export default function OnChainBalance({ refreshKey }: { refreshKey: number }) {
  const { publicKey, connected } = useWallet();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!publicKey || !connected) {
      setBalance(null);
      return;
    }
    setLoading(true);
    try {
      const bal = await getHiveBalance(publicKey);
      setBalance(bal);
    } catch {
      setBalance(null);
    } finally {
      setLoading(false);
    }
  }, [publicKey, connected]);

  // Fetch on mount and whenever wallet or refreshKey changes
  useEffect(() => {
    fetch();
  }, [fetch, refreshKey]);

  if (!connected) return null;

  return (
    <div
      className={`
        flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs
        ${isLight ? "bg-amber-50 border border-amber-200" : "bg-dark-card border border-dark-border"}
      `}
    >
      <span className="opacity-70 text-[10px] uppercase tracking-wider">
        On-Chain
      </span>
      {loading ? (
        <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin opacity-50" />
      ) : (
        <span
          className={`font-bold tabular-nums ${
            isLight ? "text-amber-700" : "text-neon-cyan"
          }`}
        >
          {balance !== null ? balance.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
        </span>
      )}
      <span className="opacity-50">$HIVE</span>
    </div>
  );
}
