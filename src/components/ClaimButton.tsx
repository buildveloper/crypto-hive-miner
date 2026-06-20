"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useGameStore } from "@/store/gameStore";
import { useThemeStore } from "@/store/themeStore";
import { useCallback, useState } from "react";
import { getExplorerUrl, getSolBalance } from "@/utils/solana";
import { toast } from "sonner";

interface Props {
  /** Increment this to trigger a balance refresh in OnChainBalance. */
  onClaimSuccess?: () => void;
}

const MIN_CLAIM = 10;
const MIN_SOL_FOR_FEE = 0.002; // ~0.002 SOL for tx fees

/**
 * Claim $HIVE button.
 *
 * Calls the server-side `/api/claim` endpoint which mints $HIVE
 * SPL tokens from the game's mint authority to the user's wallet.
 *
 * Requires:
 * - Connected wallet
 * - At least 10 unclaimed $HIVE
 * - Wallet has enough SOL for tx fees
 * - Mint authority keypair exists on the server
 */
export default function ClaimButton({ onClaimSuccess }: Props) {
  const { connected, publicKey } = useWallet();
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  const totalEarned = useGameStore((s) => s.totalEarned);
  const claimedHive = useGameStore((s) => s.claimedHive);
  const markClaimed = useGameStore((s) => s.markClaimed);

  const [claiming, setClaiming] = useState(false);

  const claimable = Math.max(0, Math.floor(totalEarned - claimedHive));

  const handleClaim = useCallback(async () => {
    if (!connected || !publicKey) {
      toast.error("Connect your wallet first");
      return;
    }
    if (claimable < MIN_CLAIM) {
      toast.error(`Need at least ${MIN_CLAIM} unclaimed $HIVE`);
      return;
    }

    // Check wallet has SOL for fees
    const solBal = await getSolBalance(publicKey);
    if (solBal < MIN_SOL_FOR_FEE) {
      toast.error("Insufficient SOL for fees", {
        description: `Your wallet needs at least ${MIN_SOL_FOR_FEE} SOL. Get some from https://faucet.solana.com`,
        duration: 8000,
      });
      return;
    }

    setClaiming(true);
    try {
      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner: publicKey.toBase58(),
          rawAmount: claimable,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? `Server error (${res.status})`);
      }

      // Mark as claimed
      markClaimed(data.amount);

      const explorerUrl = getExplorerUrl(data.signature);

      toast.success("$HIVE claimed! 🎉", {
        description: `${data.amount.toLocaleString()} HIVE → ${publicKey
          .toBase58()
          .slice(0, 4)}..${publicKey.toBase58().slice(-4)}`,
        duration: 8000,
        action: {
          label: "View Tx",
          onClick: () => window.open(explorerUrl, "_blank"),
        },
      });

      onClaimSuccess?.();
    } catch (err: any) {
      const msg = err?.message ?? "Claim failed";
      toast.error("Claim failed", {
        description: msg.length > 150 ? msg.slice(0, 150) + "..." : msg,
        duration: 6000,
      });
    } finally {
      setClaiming(false);
    }
  }, [connected, publicKey, claimable, markClaimed, onClaimSuccess]);

  if (!connected) return null;

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={handleClaim}
        disabled={claiming || claimable < MIN_CLAIM}
        className={`
          flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold
          transition-all duration-200
          ${
            isLight
              ? "bg-gradient-to-r from-amber-100 to-emerald-100 border border-emerald-400 text-emerald-700 hover:shadow-[0_0_12px_rgba(5,150,105,0.2)]"
              : "bg-gradient-to-r from-neon-purple/20 to-neon-green/20 border border-neon-green/40 text-neon-green hover:shadow-[0_0_20px_rgba(57,255,20,0.3)]"
          }
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
        `}
      >
        {claiming ? (
          <>
            <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Minting {claimable.toLocaleString()} HIVE...
          </>
        ) : (
          <>
            💰 Claim {claimable.toLocaleString()} $HIVE
          </>
        )}
      </button>
      <p
        className={`text-[10px] ${isLight ? "text-gray-400" : "text-gray-500"}`}
      >
        {claimable >= MIN_CLAIM
          ? `Mint to your wallet on Solana devnet`
          : `Earn ${MIN_CLAIM - claimable} more HIVE to claim`}
      </p>
    </div>
  );
}
