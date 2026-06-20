"use client";

import { useEffect } from "react";
import { hydrateTheme } from "@/store/themeStore";
import { Toaster } from "sonner";
import { WalletContextProvider } from "./WalletProvider";

/**
 * Client-side providers wrapper.
 * Hydrates theme on mount and provides wallet context + toast notifications.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    hydrateTheme();
  }, []);

  return (
    <WalletContextProvider>
      <Toaster
        position="top-center"
        richColors
        closeButton
        toastOptions={{
          duration: 3500,
        }}
      />
      {children}
    </WalletContextProvider>
  );
}
