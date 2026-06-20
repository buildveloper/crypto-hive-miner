"use client";

import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PhantomWalletName } from "@solana/wallet-adapter-phantom";
import { useCallback, useEffect, useState } from "react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { toast } from "sonner";

/** Shorten a Solana address for display. */
function shortAddr(addr: string) {
  return `${addr.slice(0, 4)}..${addr.slice(-4)}`;
}

export default function WalletPanel() {
  const {
    wallet,
    publicKey,
    connecting,
    connected,
    connect,
    disconnect,
    select,
  } = useWallet();
  const { connection } = useConnection();

  const [balance, setBalance] = useState<number | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  /* ── Fetch SOL balance ──────────────────────────────────── */
  const fetchBalance = useCallback(async () => {
    if (!publicKey || !connection) return;
    try {
      const lamports = await connection.getBalance(publicKey);
      setBalance(lamports / LAMPORTS_PER_SOL);
    } catch {
      setBalance(null);
    }
  }, [publicKey, connection]);

  useEffect(() => {
    if (connected) fetchBalance();
    else setBalance(null);
  }, [connected, fetchBalance]);

  /* ── Handlers ───────────────────────────────────────────── */
  const handleConnect = useCallback(async () => {
    try {
      if (!wallet) {
        select(PhantomWalletName);
        // Wait a tick for the adapter to be selected
        await new Promise((r) => setTimeout(r, 100));
      }
      await connect();
      toast.success("Wallet connected", {
        description: shortAddr(publicKey?.toBase58() ?? ""),
      });
    } catch (err: any) {
      toast.error("Connection failed", {
        description: err?.message ?? "User rejected or wallet not found",
      });
    }
  }, [wallet, connect, select, publicKey]);

  const handleDisconnect = useCallback(async () => {
    try {
      await disconnect();
      setDropdownOpen(false);
      toast.info("Wallet disconnected");
    } catch {
      toast.error("Failed to disconnect");
    }
  }, [disconnect]);

  /* ── Not connected ──────────────────────────────────────── */
  if (!connected) {
    return (
      <button
        onClick={handleConnect}
        disabled={connecting}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold
          transition-all duration-200
          dark:bg-neon-purple/20 dark:text-neon-purple dark:border dark:border-neon-purple/30
          dark:hover:bg-neon-purple/30 dark:hover:shadow-[0_0_12px_rgba(191,0,255,0.2)]
          light:bg-amber-100 light:text-amber-800 light:border light:border-amber-300
          light:hover:bg-amber-200
          disabled:opacity-50
        `}
      >
        {connecting ? (
          <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <img
            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDgiIGhlaWdodD0iMTA4IiB2aWV3Qm94PSIwIDAgMTA4IDEwOCIgZmlsbD0ibm9uZSI+CjxyZWN0IHdpZHRoPSIxMDgiIGhlaWdodD0iMTA4IiByeD0iMjYiIGZpbGw9IiNBQjlGRjIiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik00Ni41MjY3IDY5LjkyMjlDNDIuMDA1NCA3Ni44NTA5IDM0LjQyOTIgODUuNjE4MiAyNC4zNDggODUuNjE4MkMxOS41ODI0IDg1LjYxODIgMTUgODMuNjU2MyAxNSA3NS4xMzQyQzE1IDUzLjQzMDUgNDQuNjMyNiAxOS44MzI3IDcyLjEyNjggMTkuODMyN0M4Ny43NjggMTkuODMyNyA5NCAzMC42ODQ2IDk0IDQzLjAwNzlDOTQgNTguODI1OCA4My43MzU1IDc2LjkxMjIgNzMuNTMyMSA3Ni45MTIyQzcwLjI5MzkgNzYuOTEyMiA2OC43MDUzIDc1LjEzNDIgNjguNzA1MyA3Mi4zMTRDNjguNzA1MyA3MS41NzgzIDY4LjgyNzUgNzAuNzgxMiA2OS4wNzE5IDY5LjkyMjlDNjUuNTg5MyA3NS44Njk5IDU4Ljg2ODUgODEuMzg3OCA1Mi41NzU0IDgxLjM4NzhDNDcuOTkzIDgxLjM4NzggNDUuNjcxMyA3OC41MDYzIDQ1LjY3MTMgNzQuNDU5OEM0NS42NzEzIDcyLjk4ODQgNDUuOTc2OCA3MS40NTU2IDQ2LjUyNjcgNjkuOTIyOVpNODMuNjc2MSA0Mi41Nzk0QzgzLjY3NjEgNDYuMTcwNCA4MS41NTc1IDQ3Ljk2NTggNzkuMTg3NSA0Ny45NjU4Qzc2Ljc4MTYgNDcuOTY1OCA3NC42OTg5IDQ2LjE3MDQgNzQuNjk4OSA0Mi41Nzk0Qzc0LjY5ODkgMzguOTg4NSA3Ni43ODE2IDM3LjE5MzEgNzkuMTg3NSAzNy4xOTMxQzgxLjU1NzUgMzcuMTkzMSA4My42NzYxIDM4Ljk4ODUgODMuNjc2MSA0Mi41Nzk0Wk03MC4yMTAzIDQyLjU3OTVDNzAuMjEwMyA0Ni4xNzA0IDY4LjA5MTYgNDcuOTY1OCA2NS43MjE2IDQ3Ljk2NThDNjMuMzE1NyA0Ny45NjU4IDYxLjIzMyA0Ni4xNzA0IDYxLjIzMyA0Mi41Nzk1QzYxLjIzMyAzOC45ODg1IDYzLjMxNTcgMzcuMTkzMSA2NS43MjE2IDM3LjE5MzFDNjguMDkxNiAzNy4xOTMxIDcwLjIxMDMgMzguOTg4NSA3MC4yMTAzIDQyLjU3OTVaIiBmaWxsPSIjRkZGREY4Ii8+Cjwvc3ZnPg=="
            alt="Phantom"
            className="w-4 h-4"
          />
        )}
        <span>{connecting ? "Connecting..." : "Connect Wallet"}</span>
      </button>
    );
  }

  /* ── Connected ──────────────────────────────────────────── */
  return (
    <div className="relative">
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold
          transition-all duration-200
          dark:bg-neon-green/10 dark:text-neon-green dark:border dark:border-neon-green/30
          dark:hover:bg-neon-green/20
          light:bg-emerald-100 light:text-emerald-800 light:border light:border-emerald-300
          light:hover:bg-emerald-200
        `}
      >
        <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
        <span>{shortAddr(publicKey!.toBase58())}</span>
        {balance !== null && (
          <span className="opacity-60">
            {balance.toFixed(3)} SOL
          </span>
        )}
        <span className="text-[10px] opacity-50">{dropdownOpen ? "▲" : "▼"}</span>
      </button>

      {/* ── Dropdown ────────────────────────────────────────── */}
      {dropdownOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setDropdownOpen(false)}
          />
          <div
            className={`
              absolute right-0 top-full mt-1 z-50 w-44 rounded-xl border p-2 shadow-xl
              dark:bg-dark-card dark:border-dark-border
              light:bg-white light:border-gray-200
            `}
          >
            <p className="text-[10px] text-gray-500 px-2 pb-1 break-all">
              {publicKey!.toBase58()}
            </p>
            <hr className="dark:border-dark-border light:border-gray-200 mb-1" />
            <button
              onClick={handleDisconnect}
              className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-colors"
            >
              Disconnect
            </button>
          </div>
        </>
      )}
    </div>
  );
}
