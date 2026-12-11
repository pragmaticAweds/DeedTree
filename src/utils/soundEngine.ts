import type { PillarId } from '../types/deed';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine'
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.05);
}

/**
 * Warm acoustic pentatonic chimes tuned to D major / Hijaz-inspired serenity.
 * No harsh synth beeps — feels like a wooden kalimba or soft oud harmonic.
 */
export function playDeedSound(pillar: PillarId, enabled: boolean) {
  if (!enabled) return;
  try {
    if (pillar === 'roots') {
      // Deep warm grounding water chord
      playTone(220, 0, 0.75, 0.07, 'triangle');
      playTone(293.66, 0.09, 0.85, 0.06, 'sine');
      playTone(440, 0.19, 1.0, 0.05, 'sine');
    } else if (pillar === 'trunk') {
      // Steady wooden resonance
      playTone(261.63, 0, 0.6, 0.07, 'triangle');
      playTone(329.63, 0.11, 0.7, 0.06, 'sine');
      playTone(392.0, 0.22, 0.85, 0.05, 'sine');
    } else if (pillar === 'leaves') {
      // Airy reflective arpeggio
      playTone(392.0, 0, 0.65, 0.055, 'sine');
      playTone(440.0, 0.1, 0.75, 0.055, 'sine');
      playTone(587.33, 0.21, 0.95, 0.05, 'sine');
    } else {
      // Bright delicate blossom bloom
      playTone(440.0, 0, 0.55, 0.05, 'sine');
      playTone(554.37, 0.08, 0.65, 0.055, 'sine');
      playTone(659.25, 0.17, 0.85, 0.05, 'sine');
      playTone(880.0, 0.27, 0.9, 0.035, 'sine');
    }
  } catch {
    // Ignore audio restrictions silently
  }
}

export function playTasbihClick(count: number, enabled: boolean) {
  if (!enabled) return;
  try {
    const isMilestone = count > 0 && count % 33 === 0;
    if (isMilestone) {
      playTone(392, 0, 0.7, 0.065, 'sine');
      playTone(523.25, 0.12, 0.85, 0.06, 'sine');
      playTone(659.25, 0.25, 1.0, 0.05, 'sine');
    } else {
      // Tactile wooden bead click
      const base = 310 + ((count % 11) * 14);
      playTone(base, 0, 0.14, 0.045, 'triangle');
    }
  } catch {
    // Ignore
  }
}

export function playRainDuaSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const droplets = [587.33, 659.25, 783.99, 523.25, 880.0];
    droplets.forEach((f, idx) => {
      playTone(f, idx * 0.075, 0.45, 0.038, 'sine');
    });
  } catch {
    // Ignore
  }
}

export function playDewdropSound(enabled: boolean) {
  if (!enabled) return;
  try {
    // Crystalline water-drop harmonic chime
    playTone(587.33, 0, 0.45, 0.05, 'sine');
    playTone(880.0, 0.08, 0.65, 0.055, 'sine');
    playTone(1174.66, 0.17, 0.85, 0.035, 'sine');
  } catch {
    // Ignore
  }
}
