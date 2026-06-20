"use client";

import { useCallback, useRef } from "react";

/**
 * Simple sound manager using AudioContext for Web Audio API tones.
 * No external audio files needed — generates synth sounds procedurally.
 */
export function useSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = new AudioContext();
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (frequency: number, duration: number, type: OscillatorType = "sine", volume = 0.1) => {
      try {
        const ctx = getCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Audio not available
      }
    },
    [getCtx],
  );

  const playTap = useCallback(() => playTone(800, 0.08, "sine", 0.05), [playTone]);
  const playUpgrade = useCallback(() => playTone(523, 0.12, "square", 0.06), [playTone]);
  const playClaim = useCallback(() => {
    playTone(523, 0.15, "sine", 0.1);
    setTimeout(() => playTone(659, 0.15, "sine", 0.1), 100);
    setTimeout(() => playTone(784, 0.2, "sine", 0.1), 200);
  }, [playTone]);
  const playSuccess = useCallback(() => {
    playTone(659, 0.1, "sine", 0.08);
    setTimeout(() => playTone(784, 0.1, "sine", 0.08), 80);
    setTimeout(() => playTone(988, 0.15, "sine", 0.08), 160);
  }, [playTone]);

  return { playTap, playUpgrade, playClaim, playSuccess };
}
