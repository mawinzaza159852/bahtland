"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import StarBar from "@/components/StarBar";
import BanknoteSVG from "@/components/money/BanknoteSVG";
import CoinSVG from "@/components/money/CoinSVG";
import SpeakButton from "@/components/SpeakButton";
import { ALL_MONEY, getMoneyById, satangToText } from "@/lib/money";
import { addCoins, addStars, recordMarketRound, useProgress } from "@/lib/progress";
import { sfxCorrect, sfxPop, sfxRemove, sfxStar, sfxWin, sfxWrong } from "@/lib/sfx";

const TOTAL_ROUNDS = 5;

/** สินค้าในตลาดนัด (ราคาเป็นสตางค์) */
const PRODUCTS = [
  { emoji: "🍬", name: "ลูกอมองุ่น" },
  { emoji: "🥛", name: "นมกล่อง" },
  { emoji: "🍞", name: "ขนมปัง" },
  { emoji: "🍊", name: "ส้มโอหวาน" },
  { emoji: "✏️", name: "ดินสอสี" },
  { emoji: "🧸", name: "ตุ๊กตาหมี" },
  { emoji: "📚", name: "หนังสือนิทาน" },
  { emoji: "⚽", name: "ลูกบอล" },
  { emoji: "🪁", name: "ว่าวมังกร" },
  { emoji: "🚲", name: "จักรยานน้อย" },
] as const;

/** ช่วงราคาตามรอบ — ยากขึ้นเรื่อยๆ (สตางค์) */
function priceRangeForRound(round: number): { min: number; max: number } {
  if (round === 1) return { min: 300, max: 900 }; // 3-9 บาท
  if (round === 2) return { min: 1000, max: 2000 }; // 10-20 บาท
  if (round === 3) return { min: 2000, max: 5000 }; // 20-50 บาท
  if (round === 4) return { min: 5000, max: 12000 }; // 50-120 บาท
  return { min: 525, max: 1575 }; // รอบสุดท้าย: มีสตางค์ (เช่น 6.25, 12.75)
}

/** สุ่มราคาในช่วง ปัดเป็น 25 สตางค์ */
function randomPrice(round: number): number {
  const { min, max } = priceRangeForRound(round);
  const steps = Math.floor((max - min) / 25) + 1;
  return min + Math.floor(Math.random() * steps) * 25;
}

function randomProduct() {
  return PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
}

type Feedback = { kind: "correct" } | { kind: "over" } | { kind: "under" } | null;

interface RoundState {
  product: (typeof PRODUCTS)[number];
  price: number;
}

export default function MarketPage() {
  const { marketBest } = useProgress();
  const [round, setRound] = useState(1);
  const [state, setState] = useState<RoundState | null>(null);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [wrongShake, setWrongShake] = useState(false);
  const [finished, setFinished] = useState(false);
  const [gameStars, setGameStars] = useState(0);

  // สุ่มสินค้า-ราคาเมื่อเริ่มเกมและเมื่อเปลี่ยนรอบ (ทำใน effect เพื่อกัน SSR mismatch)
  useEffect(() => {
    setState({ product: randomProduct(), price: randomPrice(round) });
    setPicked({});
    setFeedback(null);
  }, [round]);

  const price = state?.price ?? 0;

  /** เงินที่ใช้จ่ายได้รอบนี้ — มีมูลค่าไม่เกินราคาสินค้า */
  const usableMoney = useMemo(
    () => ALL_MONEY.filter((m) => m.satang <= price).sort((a, b) => a.satang - b.satang),
    [price],
  );

  const total = useMemo(
    () =>
      Object.entries(picked).reduce(
        (sum, [id, n]) => sum + (getMoneyById(id)?.satang ?? 0) * n,
        0,
      ),
    [picked],
  );

  const pickMoney = (id: string) => {
    sfxPop();
    setPicked((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }));
  };

  const unpickMoney = (id: string) => {
    sfxRemove();
    setPicked((p) => {
      const n = (p[id] ?? 0) - 1;
      const next = { ...p };
      if (n > 0) next[id] = n;
      else delete next[id];
      return next;
    });
  };

  const handlePay = useCallback(() => {
    if (!state) return;
    if (total === price) {
      // ✅ จ่ายตรง!
      sfxCorrect();
      sfxStar();
      addStars(1);
      addCoins(1);
      recordMarketRound(true);
      setGameStars((s) => s + 1);
      setFeedback({ kind: "correct" });
      window.setTimeout(() => {
        if (round >= TOTAL_ROUNDS) {
          setFinished(true);
          sfxWin();
        } else {
          setRound((r) => r + 1);
        }
      }, 1400);
    } else {
      sfxWrong();
      recordMarketRound(false);
      setFeedback({ kind: total > price ? "over" : "under" });
      setWrongShake(true);
      window.setTimeout(() => setWrongShake(false), 700);
    }
  }, [state, total, price, round]);

  const restart = () => {
    setGameStars(0);
    setFinished(false);
    setRound(1);
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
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

      <header className="mt-5 text-center">
        <h1 className="text-3xl font-bold text-orange-600 sm:text-4xl">
          🛒 โซนที่ 2: ตลาดนัดนักคำนวณ
        </h1>
        <p className="mt-1 text-lg font-medium text-slate-600">
          กดเหรียญและธนบัตรใส่กระเป๋า แล้วจ่ายให้ <b>ตรงราคา</b> พอดี!
        </p>
        <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-1 text-sm font-bold text-orange-700">
          รอบที่ {Math.min(round, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
          <span aria-hidden>·</span>
          ชนะติดกัน: {marketBest} ครั้ง
        </div>
      </header>

      {finished ? (
        /* ---------- จอฉลองจบเกม ---------- */
        <section className="kid-card mx-auto mt-10 max-w-md animate-celebrate bg-white p-8 text-center ring-amber-400">
          <div className="text-7xl" aria-hidden>
            🎉
          </div>
          <h2 className="mt-4 text-3xl font-bold text-amber-600">เก่งมาก!</h2>
          <p className="mt-2 text-lg font-semibold text-slate-600">
            จ่ายเงินถูกต้องครบ {TOTAL_ROUNDS} รอบ
            <br />
            ได้ดาว {gameStars} ดวง ⭐
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-6 rounded-full bg-orange-500 px-8 py-3 text-lg font-bold text-white shadow-lg transition hover:scale-105 hover:bg-orange-400"
          >
            เล่นอีกครั้ง! 🔁
          </button>
        </section>
      ) : state ? (
        <>
          {/* ---------- การ์ดสินค้า ---------- */}
          <section
            className={`kid-card mx-auto mt-6 max-w-sm bg-white p-6 text-center ring-orange-300 ${
              wrongShake ? "animate-shake" : ""
            }`}
          >
            <div className="text-7xl" aria-hidden>
              {state.product.emoji}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-800">{state.product.name}</h2>
            <p className="mt-2 text-4xl font-extrabold text-orange-600">
              {satangToText(price)}
            </p>
            <div className="mt-3">
              <SpeakButton
                text={`${state.product.name} ราคา ${satangToText(price)}`}
                label="ฟังราคา"
              />
            </div>
          </section>

          {/* ---------- กระเป๋าเงินของเรา ---------- */}
          <section className="kid-card mt-6 bg-white/90 p-5 ring-sky-300" aria-label="กระเป๋าเงิน">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-700">🎒 กระเป๋าของหนู</h3>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-sky-100 px-4 py-1 text-xl font-extrabold text-sky-700">
                  รวม {satangToText(total)}
                </span>
                {Object.keys(picked).length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sfxRemove();
                      setPicked({});
                    }}
                    className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500 transition hover:bg-rose-100 hover:text-rose-500"
                  >
                    เอาออกทั้งหมด ✕
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl bg-sky-50 p-3">
              {Object.keys(picked).length === 0 ? (
                <p className="w-full text-center text-base font-medium text-slate-400">
                  ยังไม่มีเงินในกระเป๋า — กดเหรียญด้านล่างได้เลย!
                </p>
              ) : (
                Object.entries(picked).map(([id, n]) => {
                  const m = getMoneyById(id);
                  if (!m) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => unpickMoney(id)}
                      className="animate-pop relative rounded-2xl bg-white p-2 shadow ring-2 ring-sky-200 transition hover:ring-rose-300"
                      title={`เอาออก 1 ${m.name} (เหลือ ${n})`}
                    >
                      {m.kind === "coin" ? (
                        <CoinSVG item={m} baseSize={54} />
                      ) : (
                        <BanknoteSVG item={m} width={78} />
                      )}
                      <span className="absolute -top-2 -right-2 rounded-full bg-sky-600 px-1.5 text-xs font-bold text-white">
                        {n}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* ---------- ถาดเงินสำหรับกดหยิบ ---------- */}
          <section className="mt-6" aria-label="ถาดเงิน">
            <h3 className="text-center text-lg font-bold text-slate-700">
              👇 กดเงินใส่กระเป๋า (กดซ้ำได้หลายเหรียญ)
            </h3>
            <div className="mt-3 flex flex-wrap items-end justify-center gap-3 rounded-3xl bg-amber-50 p-4 ring-4 ring-amber-200">
              {usableMoney.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => pickMoney(m.id)}
                  className="jump-hover rounded-2xl bg-white p-2 shadow-md ring-2 ring-amber-200 transition active:scale-90"
                  title={m.name}
                >
                  {m.kind === "coin" ? (
                    <CoinSVG item={m} baseSize={74} />
                  ) : (
                    <BanknoteSVG item={m} width={118} />
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* ---------- ปุ่มจ่ายเงิน + feedback ---------- */}
          <section className="mt-6 text-center">
            {feedback?.kind === "correct" && (
              <p className="animate-celebrate text-2xl font-extrabold text-emerald-600">
                🎉 ถูกต้องนะเก่งมาก! ได้ดาว 1 ดวง
              </p>
            )}
            {feedback?.kind === "over" && (
              <p className="text-xl font-bold text-orange-500">
                🙀 เงินเกินไปแล้ว! ลองเอาออกบ้างสิ
              </p>
            )}
            {feedback?.kind === "under" && (
              <p className="text-xl font-bold text-sky-600">
                🤔 ยังใส่ไม่พอเงิน ใส่เพิ่มอีกนิดนะ
              </p>
            )}
            <button
              type="button"
              onClick={handlePay}
              disabled={feedback?.kind === "correct"}
              className="mt-4 rounded-full bg-orange-500 px-10 py-4 text-2xl font-extrabold text-white shadow-lg shadow-orange-300 ring-4 ring-orange-200 transition hover:scale-105 hover:bg-orange-400 disabled:opacity-50"
            >
              💸 จ่ายเงิน!
            </button>
          </section>
        </>
      ) : (
        <p className="mt-10 text-center text-lg font-bold text-slate-400">กำลังเปิดร้าน...</p>
      )}
    </main>
  );
}
