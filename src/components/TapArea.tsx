"use client";

import { useGameStore } from "@/store/gameStore";
import { useCallback, useEffect, useRef, useState } from "react";
import { useThemeStore } from "@/store/themeStore";

/* ─── Particle helpers ──────────────────────────────────────────── */
interface Particle {
  id: number;
  x: number;
  y: number;
  value: string;
  key: number;
  ts: number;
}

let particleId = 0;

/* ─── Component ─────────────────────────────────────────────────── */
interface TapAreaProps {
  /** Called on each tap (for sound effects). */
  onTap?: () => void;
}

export default function TapArea({ onTap }: TapAreaProps) {
  const tap = useGameStore((s) => s.tap);
  const clickPower = useGameStore((s) => s.clickPower);
  const multiplier = useGameStore((s) => s.multiplier);
  const theme = useThemeStore((s) => s.theme);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [pressing, setPressing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const particleCount = useRef(0);

  const handleTap = useCallback(
    (clientX: number, clientY: number) => {
      tap();
      onTap?.();

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;

      const earned = Math.floor(clickPower * multiplier);
      const value = earned >= 1000 ? `+${earned.toLocaleString()}` : `+${earned}`;

      const id = particleId++;
      const now = Date.now();
      const p: Particle = { id, x, y, value, key: now + Math.random(), ts: now };
      particleCount.current++;

      setParticles((prev) => {
        // Keep max 20 particles to avoid jank
        const next = [...prev, p];
        return next.length > 20 ? next.slice(next.length - 20) : next;
      });

      // Remove after animation
      setTimeout(() => {
        setParticles((prev) => prev.filter((q) => q.id !== id));
        particleCount.current--;
      }, 800);
    },
    [tap, clickPower, multiplier, onTap],
  );

  /* Keyboard support */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) handleTap(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleTap]);

  const isLight = theme === "light";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* ── Tap area ──────────────────────────────────────── */}
      <div
        ref={containerRef}
        role="button"
        tabIndex={0}
        aria-label="Tap to harvest $HIVE"
        className={`
          relative flex items-center justify-center
          w-64 h-64 sm:w-72 sm:h-72
          rounded-full cursor-pointer select-none
          touch-none
          animate-pulse-glow
          transition-transform duration-75
          ${pressing ? "animate-click-pop" : ""}
          active:scale-95
          ${
            isLight
              ? "bg-gradient-to-br from-emerald-50 to-white border-2 border-emerald-300/60 hover:border-emerald-400"
              : "bg-gradient-to-br from-dark-card to-dark-card-hover border-2 border-neon-green/40 hover:border-neon-green/70"
          }
        `}
        onMouseDown={() => setPressing(true)}
        onMouseUp={() => setPressing(false)}
        onMouseLeave={() => setPressing(false)}
        onTouchStart={() => setPressing(true)}
        onTouchEnd={() => setPressing(false)}
        onPointerDown={(e) => {
          setPressing(true);
          handleTap(e.clientX, e.clientY);
        }}
        onPointerUp={() => setPressing(false)}
      >
        {/* ── Hex / Hive illustration ──────────────────────── */}
        <div className="absolute inset-0 flex items-center justify-center animate-float pointer-events-none">
          <svg viewBox="0 0 100 100" className="w-3/4 h-3/4" style={{ opacity: 0.8 }}>
            <defs>
              <radialGradient id="hiveGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={isLight ? "#059669" : "#39ff14"} stopOpacity="0.2" />
                <stop offset="100%" stopColor={isLight ? "#059669" : "#39ff14"} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="48" fill="url(#hiveGlow)" />
            <path
              d="M50 5 L90 27.5 L90 72.5 L50 95 L10 72.5 L10 27.5 Z"
              fill="none"
              stroke={isLight ? "#059669" : "#39ff14"}
              strokeWidth="2"
              strokeOpacity="0.6"
            />
            <path
              d="M50 20 L75 32.5 L75 67.5 L50 80 L25 67.5 L25 32.5 Z"
              fill="none"
              stroke={isLight ? "#d97706" : "#bf00ff"}
              strokeWidth="1.5"
              strokeOpacity="0.5"
            />
            <circle cx="50" cy="50" r="6" fill={isLight ? "#059669" : "#39ff14"} opacity="0.7">
              <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>

        {/* ── Tap hint ─────────────────────────────────────── */}
        <span
          className={`relative z-10 text-sm font-semibold pointer-events-none ${
            isLight ? "text-emerald-400/60" : "text-white/40"
          }`}
        >
          TAP TO MINE
        </span>

        {/* ── Particles ────────────────────────────────────── */}
        {particles.map((p) => (
          <span
            key={p.key}
            className={`absolute pointer-events-none font-bold text-sm animate-particle-up ${
              isLight ? "text-emerald-600" : "text-neon-green"
            }`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              textShadow: isLight
                ? "0 0 4px rgba(5,150,105,0.4)"
                : "0 0 6px rgba(57,255,20,0.8)",
            }}
          >
            {p.value}
          </span>
        ))}
      </div>

      {/* ── Hint ──────────────────────────────────────────────── */}
      <p
        className={`text-xs select-none ${
          isLight ? "text-gray-400" : "text-gray-500"
        }`}
      >
        Tap the hive &middot; Press{" "}
        <kbd
          className={`px-1.5 py-0.5 rounded ${
            isLight
              ? "bg-gray-200 text-gray-600"
              : "bg-dark-card text-neon-cyan"
          }`}
        >
          Space
        </kbd>
      </p>
    </div>
  );
}
