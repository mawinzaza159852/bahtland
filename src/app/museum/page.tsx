"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MoneyIcon from "@/components/money/MoneyIcon";
import SpeakButton from "@/components/SpeakButton";
import StarBar from "@/components/StarBar";
import { BANKNOTES, COINS, type MoneyItem, type MoneySide } from "@/lib/money";
import { markMuseumSeen, useProgress } from "@/lib/progress";

type Tab = "coins" | "notes";

export default function MuseumPage() {
  const { museumSeen } = useProgress();
  const [tab, setTab] = useState<Tab>("coins");
  const [selected, setSelected] = useState<MoneyItem | null>(null);
  const [side, setSide] = useState<MoneySide>("front");

  // เมื่อเปิดดูเงินชิ้นใด บันทึกว่าได้เรียนรู้แล้ว
  useEffect(() => {
    if (selected) markMuseumSeen(selected.id);
  }, [selected]);

  const items = tab === "coins" ? COINS : BANKNOTES;

  const closeModal = () => {
    setSelected(null);
    setSide("front");
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-10">
      {/* แถบบน */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="rounded-full bg-white px-4 py-2 font-bold text-slate-600 shadow-md ring-2 ring-slate-200 transition hover:scale-105"
        >
          ← หน้าแรก
        </Link>
        <StarBar />
      </div>

      {/* หัวเรื่อง */}
      <header className="mt-6 text-center">
        <div className="animate-floaty text-5xl" aria-hidden>
          🏛️✨
        </div>
        <h1 className="mt-2 text-3xl font-bold text-violet-700 sm:text-5xl">
          โซนที่ 1: พิพิธภัณฑ์มหัศจรรย์
        </h1>
        <p className="mt-2 text-lg font-medium text-slate-600">
          แตะที่เหรียญหรือธนบัตร เพื่อดูภาพขยายและฟังเรื่องราวของมัน
        </p>
      </header>

      {/* แท็บสลับ */}
      <div className="mt-8 flex justify-center gap-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "coins"}
          onClick={() => setTab("coins")}
          className={`rounded-full px-6 py-2.5 text-lg font-bold shadow-md transition ${
            tab === "coins"
              ? "bg-violet-500 text-white ring-4 ring-violet-200"
              : "bg-white text-slate-600 hover:bg-violet-50"
          }`}
        >
          🪙 เหรียญ (6 ชนิด)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "notes"}
          onClick={() => setTab("notes")}
          className={`rounded-full px-6 py-2.5 text-lg font-bold shadow-md transition ${
            tab === "notes"
              ? "bg-violet-500 text-white ring-4 ring-violet-200"
              : "bg-white text-slate-600 hover:bg-violet-50"
          }`}
        >
          💵 ธนบัตร (5 ชนิด)
        </button>
      </div>

      {/* กริดแสดงเงิน */}
      <section className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3" aria-label="รายการเงินในพิพิธภัณฑ์">
        {items.map((m) => {
          const seen = museumSeen.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelected(m);
                setSide("front");
              }}
              className="kid-card jump-hover relative flex flex-col items-center gap-2 bg-white/80 p-5 ring-violet-300 hover:bg-white"
            >
              {seen && (
                <span
                  className="absolute -top-2 -right-2 rotate-12 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white shadow"
                  title="ดูแล้ว"
                >
                  ✓ ดูแล้ว
                </span>
              )}
              <MoneyIcon item={m} side="front" size={m.kind === "coin" ? 115 : 165} />
              <span className="text-lg font-bold text-slate-700">{m.name}</span>
              <span className="text-sm font-semibold text-slate-400">แตะเพื่อดูรายละเอียด</span>
            </button>
          );
        })}
      </section>

      {/* โมดัลรายละเอียด */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-label={`รายละเอียด ${selected.name}`}
        >
          <div
            className="kid-card animate-celebrate w-full max-w-lg bg-white p-6 ring-violet-400"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h2 className="text-2xl font-bold text-slate-800">{selected.name}</h2>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full bg-slate-100 px-3 py-1 text-xl font-bold text-slate-500 transition hover:bg-rose-100 hover:text-rose-500"
                aria-label="ปิดหน้าต่าง"
              >
                ✕
              </button>
            </div>

            {/* ปุ่มสลับด้านหน้า/หลัง */}
            <div className="mt-4 flex justify-center gap-2">
              {(["front", "back"] as MoneySide[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSide(s)}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                    side === s
                      ? "bg-violet-500 text-white"
                      : "bg-violet-100 text-violet-600 hover:bg-violet-200"
                  }`}
                >
                  {s === "front" ? "ด้านหน้า" : "ด้านหลัง"}
                </button>
              ))}
            </div>

            {/* ภาพใหญ่: ภาพวาดการ์ตูนชัดเจน + ภาพถ่ายจริงประกอบ (ถ้ามี) */}
            <div className="mt-4 flex flex-col items-center gap-4">
              <MoneyIcon
                item={selected}
                side={side}
                size={selected.kind === "coin" ? 190 : 340}
              />
              {selected.images[side] && (
                <figure className="text-center">
                  <MoneyIcon
                    item={selected}
                    side={side}
                    size={selected.kind === "coin" ? 150 : 260}
                    preferPhoto
                  />
                  <figcaption className="mt-1.5 text-xs font-semibold text-slate-400">
                    📷 ภาพถ่ายจริงจาก Wikimedia Commons
                    {selected.kind === "banknote" && " (ธนบัตรรุ่นก่อน เพื่อการเรียนรู้)"}
                  </figcaption>
                </figure>
              )}
            </div>

            {/* ข้อความบรรยาย */}
            <p className="mt-4 rounded-2xl bg-violet-50 p-4 text-base font-medium leading-relaxed text-slate-700">
              {side === "front" ? selected.descFront : selected.descBack}
            </p>

            {/* ปุ่มฟังเสียง */}
            <div className="mt-4 flex justify-center">
              <SpeakButton text={side === "front" ? selected.descFront : selected.descBack} />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
