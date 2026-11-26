"use client";

import Link from "next/link";
import { useState } from "react";
import StarBar from "@/components/StarBar";
import { BADGES, resetProgress, useProgress } from "@/lib/progress";
import { ALL_MONEY } from "@/lib/money";

export default function RewardsPage() {
  const progress = useProgress();
  const { stars, coins, badges, museumSeen, marketBest, changeBest } = progress;
  const [confirming, setConfirming] = useState(false);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="rounded-full bg-white px-4 py-2 font-bold text-slate-600 shadow-md ring-2 ring-slate-200 transition hover:scale-105"
        >
          ← หน้าแรก
        </Link>
        <StarBar />
      </div>

      <header className="mt-6 text-center">
        <div className="animate-floaty text-5xl" aria-hidden>
          🏆🎖️🌟
        </div>
        <h1 className="mt-2 text-3xl font-bold text-amber-600 sm:text-5xl">
          โซนที่ 4: มุมสะสมความสำเร็จ
        </h1>
        <p className="mt-2 text-lg font-medium text-slate-600">
          เก็บดาวและเหรียญตราให้เยอะๆ เพื่อเป็นนักคำนวณตัวจริงของ BahtLand!
        </p>
      </header>

      {/* ---------- การ์ดสรุปดาว-เหรียญ ---------- */}
      <section className="mt-8 grid grid-cols-2 gap-5" aria-label="ความสำเร็จสะสม">
        <div className="kid-card jump-hover bg-white p-6 text-center ring-amber-400">
          <div className="text-6xl" aria-hidden>
            ⭐
          </div>
          <p className="mt-2 text-5xl font-extrabold text-amber-600">{stars}</p>
          <p className="mt-1 text-lg font-bold text-slate-600">ดาวสะสม</p>
        </div>
        <div className="kid-card jump-hover bg-white p-6 text-center ring-yellow-400">
          <div className="text-6xl" aria-hidden>
            🪙
          </div>
          <p className="mt-2 text-5xl font-extrabold text-yellow-600">{coins}</p>
          <p className="mt-1 text-lg font-bold text-slate-600">เหรียญสะสม</p>
        </div>
      </section>

      {/* ---------- สถิติย่อย ---------- */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="สถิติการเล่น">
        <div className="rounded-2xl bg-violet-100 p-4 text-center ring-2 ring-violet-300">
          <p className="text-3xl" aria-hidden>
            🏛️
          </p>
          <p className="mt-1 text-2xl font-extrabold text-violet-700">
            {museumSeen.length}/{ALL_MONEY.length}
          </p>
          <p className="text-sm font-bold text-violet-600">ชิ้นที่ดูแล้วในพิพิธภัณฑ์</p>
        </div>
        <div className="rounded-2xl bg-orange-100 p-4 text-center ring-2 ring-orange-300">
          <p className="text-3xl" aria-hidden>
            🛒
          </p>
          <p className="mt-1 text-2xl font-extrabold text-orange-700">{marketBest}</p>
          <p className="text-sm font-bold text-orange-600">ชนะตลาดนัดติดต่อกัน</p>
        </div>
        <div className="rounded-2xl bg-emerald-100 p-4 text-center ring-2 ring-emerald-300">
          <p className="text-3xl" aria-hidden>
            🧧
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">{changeBest}</p>
          <p className="text-sm font-bold text-emerald-600">ทอนเงินถูกติดต่อกัน</p>
        </div>
      </section>

      {/* ---------- เหรียญตรา Badges ---------- */}
      <section className="mt-10" aria-label="เหรียญตรา">
        <h2 className="text-center text-2xl font-bold text-slate-700">
          🎖️ เหรียญตรา ({badges.length}/{BADGES.length})
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {BADGES.map((b) => {
            const earned = badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`kid-card flex items-center gap-4 p-4 transition ${
                  earned
                    ? "animate-celebrate bg-white ring-amber-400"
                    : "bg-slate-100 opacity-60 ring-slate-300"
                }`}
              >
                <span className={`text-5xl ${earned ? "" : "grayscale"}`} aria-hidden>
                  {b.emoji}
                </span>
                <div>
                  <p className="text-lg font-extrabold text-slate-800">
                    {b.name} {earned && "✨"}
                  </p>
                  <p className="text-sm font-medium text-slate-500">
                    {earned ? "ได้รับแล้ว! เก่งมาก" : b.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- รีเซ็ต ---------- */}
      <section className="mt-10 text-center">
        {confirming ? (
          <div className="inline-block rounded-2xl bg-rose-50 p-4 ring-2 ring-rose-300">
            <p className="text-base font-bold text-rose-700">
              แน่ใจนะ? ดาวและเหรียญตราทั้งหมดจะหายเลยนะ!
            </p>
            <div className="mt-3 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirming(false);
                }}
                className="rounded-full bg-rose-500 px-5 py-2 font-bold text-white shadow transition hover:bg-rose-400"
              >
                ลบทุกอย่าง!
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-full bg-white px-5 py-2 font-bold text-slate-600 shadow ring-2 ring-slate-200"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="text-sm font-bold text-slate-400 underline transition hover:text-rose-500"
          >
            เริ่มใหม่ทั้งหมด (ลบความคืบหน้า)
          </button>
        )}
      </section>
    </main>
  );
}
