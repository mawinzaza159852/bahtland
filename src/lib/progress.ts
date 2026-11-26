"use client";

/**
 * ระบบสะสมความคืบหน้า: ดาว เหรียญตรา (badges) เก็บใน localStorage
 *
 * ⚠️ ชื่อ/คำอธิบายของเหรียญตรา และตัวเลขเงื่อนไขการได้
 *    ย้ายไปอยู่ที่ src/config/bahtland.ts แล้ว (หัวข้อ 5)
 */

import { useEffect, useState } from "react";
import { ALL_MONEY, BADGE_GOALS, BADGES } from "@/config/bahtland";

export type { BadgeDef } from "@/config/bahtland";
export { BADGES } from "@/config/bahtland";

const KEY = "bahtland-progress-v1";
const EVENT = "bahtland-progress-changed";

export interface Progress {
  stars: number;
  coins: number;
  badges: string[];
  museumSeen: string[];
  marketBest: number; // ชนะติดต่อกันสูงสุดในโซนตลาดนัด
  changeBest: number; // ชนะติดต่อกันสูงสุดในโซนทอนเงิน
}

export const EMPTY_PROGRESS: Progress = {
  stars: 0,
  coins: 0,
  badges: [],
  museumSeen: [],
  marketBest: 0,
  changeBest: 0,
};

function read(): Progress {
  if (typeof window === "undefined") return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY_PROGRESS;
    return { ...EMPTY_PROGRESS, ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function write(p: Progress): void {
  window.localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** อัปเดต progress แบบ functional แล้ว broadcast ให้ทุก component รู้ */
function update(fn: (p: Progress) => Progress): Progress {
  const next = fn(read());
  write(next);
  return next;
}

/** เพิ่มดาว — ตรวจเงื่อนไขเหรียญตราดาวอัตโนมัติ */
export function addStars(n: number): Progress {
  return update((p) => {
    const stars = p.stars + n;
    const gained: string[] = [];
    if (stars >= BADGE_GOALS.starsTier1) gained.push("star-10");
    if (stars >= BADGE_GOALS.starsTier2) gained.push("star-50");
    return { ...p, stars, badges: [...new Set([...p.badges, ...gained])] };
  });
}

/** เพิ่มเหรียญสะสม — ตรวจเงื่อนไขเหรียญตราเหรียญอัตโนมัติ */
export function addCoins(n: number): Progress {
  return update((p) => {
    const coins = p.coins + n;
    const gained: string[] = [];
    if (coins >= BADGE_GOALS.coins) gained.push("coin-20");
    return { ...p, coins, badges: [...new Set([...p.badges, ...gained])] };
  });
}

/** บันทึกว่าเด็กเปิดดูเงินชิ้นนี้ในพิพิธภัณฑ์แล้ว */
export function markMuseumSeen(id: string): Progress {
  return update((p) => {
    const museumSeen = [...new Set([...p.museumSeen, id])];
    const gained: string[] = [];
    if (museumSeen.length >= ALL_MONEY.length) gained.push("explorer");
    return { ...p, museumSeen, badges: [...new Set([...p.badges, ...gained])] };
  });
}

/** บันทึกผลรอบเกมตลาดนัด: win = ชนะรอบนี้ */
export function recordMarketRound(win: boolean): Progress {
  return update((p) => {
    const streak = win ? p.marketBest + 1 : 0;
    const gained: string[] = [];
    if (win) gained.push("first-shop");
    if (streak >= BADGE_GOALS.winStreak) gained.push("shop-master");
    return { ...p, marketBest: streak, badges: [...new Set([...p.badges, ...gained])] };
  });
}

/** บันทึกผลรอบเกมทอนเงิน */
export function recordChangeRound(win: boolean): Progress {
  return update((p) => {
    const streak = win ? p.changeBest + 1 : 0;
    const gained: string[] = [];
    if (win) gained.push("first-change");
    if (streak >= BADGE_GOALS.winStreak) gained.push("change-master");
    return { ...p, changeBest: streak, badges: [...new Set([...p.badges, ...gained])] };
  });
}

/** ล้างความคืบหน้าทั้งหมด */
export function resetProgress(): void {
  write(EMPTY_PROGRESS);
}

/** React hook: อ่าน progress แบบ reactive (รีเรนเดอร์เมื่อมีการเปลี่ยนแปลง) */
export function useProgress(): Progress {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);

  useEffect(() => {
    setProgress(read());
    const onChange = () => setProgress(read());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);

  return progress;
}
