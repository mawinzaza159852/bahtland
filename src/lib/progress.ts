"use client";

/** ระบบสะสมความคืบหน้า: ดาว เหรียญตรา (badges) เก็บใน localStorage */

import { useEffect, useState } from "react";
import { ALL_MONEY } from "./money";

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

export interface BadgeDef {
  id: string;
  emoji: string;
  name: string;
  description: string;
}

export const BADGES: BadgeDef[] = [
  { id: "explorer", emoji: "🔍", name: "นักสำรวจตัวน้อย", description: "ดูข้อมูลครบทุกชิ้นในพิพิธภัณฑ์" },
  { id: "first-shop", emoji: "🛍️", name: "นักช้อปมือใหม่", description: "จ่ายเงินถูกครั้งแรกในตลาดนัด" },
  { id: "shop-master", emoji: "🏆", name: "นักคำนวณปรมาจารย์", description: "ชนะตลาดนัดติดต่อกัน 5 รอบ" },
  { id: "first-change", emoji: "💰", name: "พี่อั่งเปามือใหม่", description: "ทอนเงินถูกครั้งแรก" },
  { id: "change-master", emoji: "👑", name: "เจ้าของร้านตัวจริง", description: "ทอนเงินถูกติดต่อกัน 5 รอบ" },
  { id: "star-10", emoji: "⭐", name: "สะสมดาว 10 ดวง", description: "เก็บดาวครบ 10 ดวง" },
  { id: "star-50", emoji: "🌟", name: "ดวงดาวแห่ง BahtLand", description: "เก็บดาวครบ 50 ดวง" },
  { id: "coin-20", emoji: "🪙", name: "กระปุกสลากดินแดน", description: "สะสมเหรียญครบ 20 เหรียญ" },
];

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

export function addStars(n: number): Progress {
  return update((p) => {
    const stars = p.stars + n;
    const gained: string[] = [];
    if (stars >= 10) gained.push("star-10");
    if (stars >= 50) gained.push("star-50");
    return { ...p, stars, badges: [...new Set([...p.badges, ...gained])] };
  });
}

export function addCoins(n: number): Progress {
  return update((p) => {
    const coins = p.coins + n;
    const gained: string[] = [];
    if (coins >= 20) gained.push("coin-20");
    return { ...p, coins, badges: [...new Set([...p.badges, ...gained])] };
  });
}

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
    if (streak >= 5) gained.push("shop-master");
    return { ...p, marketBest: streak, badges: [...new Set([...p.badges, ...gained])] };
  });
}

/** บันทึกผลรอบเกมทอนเงิน */
export function recordChangeRound(win: boolean): Progress {
  return update((p) => {
    const streak = win ? p.changeBest + 1 : 0;
    const gained: string[] = [];
    if (win) gained.push("first-change");
    if (streak >= 5) gained.push("change-master");
    return { ...p, changeBest: streak, badges: [...new Set([...p.badges, ...gained])] };
  });
}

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
