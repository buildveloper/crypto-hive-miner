"use client";

import { useThemeStore } from "@/store/themeStore";

export type Tab = "home" | "rigs" | "stake" | "leaderboard" | "profile";

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Mine", icon: "⛏️" },
  { id: "rigs", label: "Rigs", icon: "🛠️" },
  { id: "stake", label: "Stake", icon: "🏦" },
  { id: "leaderboard", label: "Top", icon: "🏆" },
  { id: "profile", label: "Profile", icon: "👤" },
];

export default function TabNav({ active, onChange }: Props) {
  const theme = useThemeStore((s) => s.theme);
  const isLight = theme === "light";

  return (
    <nav
      className={`
        flex border-b
        ${isLight ? "bg-white/90 border-gray-200" : "bg-dark-bg/90 border-dark-border"}
        backdrop-blur-md
      `}
    >
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-semibold
              transition-all duration-200 relative
              ${
                isActive
                  ? isLight
                    ? "text-emerald-600"
                    : "text-neon-green"
                  : isLight
                    ? "text-gray-400 hover:text-gray-600"
                    : "text-gray-500 hover:text-gray-300"
              }
            `}
          >
            <span className="text-base leading-none">{tab.icon}</span>
            <span>{tab.label}</span>
            {/* Active indicator */}
            {isActive && (
              <span
                className={`absolute bottom-0 left-1/4 right-1/4 h-0.5 rounded-full ${
                  isLight ? "bg-emerald-500" : "bg-neon-green"
                }`}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
