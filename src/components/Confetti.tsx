"use client";

import { useEffect, useState, useCallback } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
}

let pid = 0;

const COLORS = ["#39ff14", "#bf00ff", "#00f0ff", "#ffd700", "#ff6b6b", "#ff9ff3"];

/**
 * Confetti burst component.
 * Call `burst()` to trigger a particle explosion.
 */
export function useConfetti() {
  const [particles, setParticles] = useState<Particle[]>([]);

  const burst = useCallback((count = 30) => {
    const now = Date.now();
    const newP: Particle[] = Array.from({ length: count }, () => ({
      id: pid++,
      x: Math.random() * 100,
      y: Math.random() * 30 + 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 6 + 3,
      speedX: (Math.random() - 0.5) * 3,
      speedY: Math.random() * 3 + 1,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
    }));
    setParticles((prev) => [...prev.slice(-50), ...newP]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newP.some((n) => n.id === p.id)));
    }, 2500);
  }, []);

  const el = particles.length > 0 ? (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute animate-particle-up"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: "50%",
            boxShadow: `0 0 6px ${p.color}`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  ) : null;

  return { burst, confettiEl: el };
}
