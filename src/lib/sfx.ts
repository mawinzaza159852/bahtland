/** เสียงเอฟเฟกต์เกม — สังเคราะห์ด้วย Web Audio API (ไม่ต้องมีไฟล์เสียง) */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

interface ToneOpts {
  freq: number;
  duration?: number;
  type?: OscillatorType;
  delay?: number;
  gain?: number;
}

/** เล่นโน้ตเดี่ยว */
function tone({ freq, duration = 0.15, type = "sine", delay = 0, gain = 0.15 }: ToneOpts): void {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  // ค่อยๆ ลดเสียง (envelope) ให้นุ่มหู
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/** เสียง "ป๊อบ" เมื่อหยิบเหรียญ/ธนบัตรใส่กระเป๋า */
export function sfxPop(): void {
  tone({ freq: 880, duration: 0.08, type: "triangle", gain: 0.12 });
}

/** เสียง "เป๊าะ" เมื่อเอาเงินออกจากกระเป๋า */
export function sfxRemove(): void {
  tone({ freq: 520, duration: 0.08, type: "triangle", gain: 0.1 });
}

/** เสียง "แง้ม! ถูกต้อง" */
export function sfxCorrect(): void {
  tone({ freq: 660, duration: 0.12, type: "sine" });
  tone({ freq: 880, duration: 0.14, type: "sine", delay: 0.12 });
  tone({ freq: 1100, duration: 0.2, type: "sine", delay: 0.26 });
}

/** เสียง "อุ๊ปส์ ยังไม่ถูก" */
export function sfxWrong(): void {
  tone({ freq: 220, duration: 0.2, type: "sawtooth", gain: 0.08 });
  tone({ freq: 180, duration: 0.25, type: "sawtooth", delay: 0.18, gain: 0.08 });
}

/** เสียงฉลองชัยชนะ (ดนตรีขึ้นบันได) */
export function sfxWin(): void {
  const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
  notes.forEach((f, i) => tone({ freq: f, duration: 0.18, type: "triangle", delay: i * 0.13 }));
  tone({ freq: 1319, duration: 0.35, type: "triangle", delay: 0.55 });
}

/** เสียงได้ดาว (ประกายๆ) */
export function sfxStar(): void {
  tone({ freq: 1047, duration: 0.1, type: "sine" });
  tone({ freq: 1319, duration: 0.15, type: "sine", delay: 0.1 });
}
