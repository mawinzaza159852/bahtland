"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import StarBar from "@/components/StarBar";
import BanknoteSVG from "@/components/money/BanknoteSVG";
import CoinSVG from "@/components/money/CoinSVG";
import SpeakButton from "@/components/SpeakButton";
import { ALL_MONEY, getMoneyById, satangToText } from "@/lib/money";
import { addCoins, addStars, recordChangeRound, useProgress } from "@/lib/progress";
import { sfxCorrect, sfxPop, sfxRemove, sfxStar, sfxWin, sfxWrong } from "@/lib/sfx";

const TOTAL_ROUNDS = 5;

/** สินค้าในร้านพี่อั่งเปา */
const PRODUCTS = [
  { emoji: "🍜", name: "ก๋วยเตี๋ยว" },
  { emoji: "🧃", name: "น้ำผลไม้" },
  { emoji: "🍪", name: "คุกกี้" },
  { emoji: "🎈", name: "ลูกโป่ง" },
  { emoji: "🎨", name: "สีระบายน้ำ" },
  { emoji: "🧢", name: "หมวกแก๊ป" },
  { emoji: "🪀", name: "ตัวเด้งยาง" },
  { emoji: "🍧", name: "น้ำแข็งไส" },
  { emoji: "🥁", name: "กลองเด็ก" },
  { emoji: "🛴", name: "สเก็ตบอร์ด" },
] as const;

/**
 * ตั้งโจทย์ตามรอบ: สุ่มราคา (ปัดเป็น 25 สตางค์) แล้วเลือกธนบัตรที่ลูกค้าจ่าย
 * ให้ยอดทอนอยู่ในช่วงที่เหมาะกับระดับรอบ
 */
function makeQuestion(round: number): { product: (typeof PRODUCTS)[number]; price: number; paid: number } {
  const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
  let min: number, max: number, paid: number;
  if (round === 1) {
    min = 300; max = 900; paid = 2000; // ทอน 11-17 บาท
  } else if (round === 2) {
    min = 1000; max = 1900; paid = 2000; // ทอน 1-10 บาท
  } else if (round === 3) {
    min = 2000; max = 4500; paid = 5000; // ทอน 5-30 บาท
  } else if (round === 4) {
    min = 5000; max = 9500; paid = 10000; // ทอน 5-50 บาท
  } else {
    min = 525; max = 1975; paid = 2000; // ทอนมีสตางค์ เช่น 12.50
  }
  const steps = Math.floor((max - min) / 25) + 1;
  const price = min + Math.floor(Math.random() * steps) * 25;
  return { product, price, paid };
}

type Feedback = { kind: "correct" } | { kind: "over" } | { kind: "under" } | null;

export default function ChangePage() {
  const { changeBest } = useProgress();
  const [round, setRound] = useState(1);
  const [q, setQ] = useState<ReturnType<typeof makeQuestion> | null>(null);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [wrongShake, setWrongShake] = useState(false);
  const [finished, setFinished] = useState(false);
  const [gameStars, setGameStars] = useState(0);

  useEffect(() => {
    setQ(makeQuestion(round));
    setPicked({});
    setFeedback(null);
  }, [round]);

  const price = q?.price ?? 0;
  const paid = q?.paid ?? 0;
  const changeDue = paid - price; // ยอดทอนที่ถูกต้อง

  /** เงินสำหรับทอน — มีมูลค่าไม่เกินยอดทอน */
  const usableMoney = useMemo(
    () => ALL_MONEY.filter((m) => m.satang <= changeDue).sort((a, b) => a.satang - b.satang),
    [changeDue],
  );

  const totalPicked = useMemo(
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
    setFeedback(null);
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

  const handleGiveChange = useCallback(() => {
    if (!q) return;
    if (totalPicked === changeDue) {
      sfxCorrect();
      sfxStar();
      addStars(1);
      addCoins(1);
      recordChangeRound(true);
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
      recordChangeRound(false);
      setFeedback({ kind: totalPicked > changeDue ? "over" : "under" });
      setWrongShake(true);
      window.setTimeout(() => setWrongShake(false), 700);
    }
  }, [q, totalPicked, changeDue, round]);

  const restart = () => {
    setGameStars(0);
    setFinished(false);
    setRound(1);
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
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
        <h1 className="text-3xl font-bold text-emerald-700 sm:text-4xl">
          🧧 โซนที่ 3: พี่อั่งเปาพาช้อปทอนเงิน
        </h1>
        <p className="mt-1 text-lg font-medium text-slate-600">
          ลูกค้าจ่ายเงินมาแล้ว ช่วยพี่อั่งเปา ทอนเงินให้ <b>ถูกต้อง</b> นะ!
        </p>
        <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-sm font-bold text-emerald-700">
          รอบที่ {Math.min(round, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
          <span aria-hidden>·</span>
          ชนะติดกัน: {changeBest} ครั้ง
        </div>
      </header>

      {finished ? (
        <section className="kid-card mx-auto mt-10 max-w-md animate-celebrate bg-white p-8 text-center ring-amber-400">
          <div className="text-7xl" aria-hidden>
            🧧🎉
          </div>
          <h2 className="mt-4 text-3xl font-bold text-emerald-600">สุดยอดพ่อค้า!</h2>
          <p className="mt-2 text-lg font-semibold text-slate-600">
            ทอนเงินถูกต้องครบ {TOTAL_ROUNDS} รอบ
            <br />
            ได้ดาว {gameStars} ดวง ⭐
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-6 rounded-full bg-emerald-500 px-8 py-3 text-lg font-bold text-white shadow-lg transition hover:scale-105 hover:bg-emerald-400"
          >
            เล่นอีกครั้ง! 🔁
          </button>
        </section>
      ) : q ? (
        <>
          {/* ---------- โจทย์ ---------- */}
          <section
            className={`kid-card mx-auto mt-6 max-w-lg bg-white p-6 text-center ring-emerald-300 ${
              wrongShake ? "animate-shake" : ""
            }`}
          >
            <div className="flex items-center justify-center gap-4">
              <span className="text-6xl" aria-hidden>
                🧧
              </span>
              <div className="text-left">
                <p className="text-base font-bold text-slate-500">ลูกค้าซื้อ</p>
                <p className="text-xl font-bold text-slate-800">
                  {q.product.emoji} {q.product.name}
                </p>
                <p className="text-lg font-extrabold text-emerald-600">
                  ราคา {satangToText(price)}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-emerald-50 p-4">
              <p className="text-base font-bold text-slate-600">
                ลูกค้ายื่นธนบัตรมาให้
                <span className="mx-2 inline-block rounded-lg bg-emerald-600 px-3 py-1 text-2xl font-extrabold text-white">
                  {satangToText(paid)}
                </span>
              </p>
              <p className="mt-2 text-lg font-extrabold text-emerald-700">
                ต้องทอนให้ลูกค้าเท่าไหร่นะ? 🤔
              </p>
            </div>
            <div className="mt-3">
              <SpeakButton
                text={`ลูกค้าซื้อ${q.product.name} ราคา ${satangToText(price)} ลูกค้าจ่ายมา ${satangToText(
                  paid,
                )} ต้องทอนเงินให้ลูกค้าเท่าไหร่กันนะ`}
                label="ฟังโจทย์"
              />
            </div>
          </section>

          {/* ---------- ถาดทอนของเรา ---------- */}
          <section className="kid-card mt-6 bg-white/90 p-5 ring-sky-300" aria-label="ถาดทอนเงิน">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-700">💵 เงินที่จะทอนให้ลูกค้า</h3>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-sky-100 px-4 py-1 text-xl font-extrabold text-sky-700">
                  รวม {satangToText(totalPicked)}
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
                    ทิ้งทั้งหมด ✕
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl bg-sky-50 p-3">
              {Object.keys(picked).length === 0 ? (
                <p className="w-full text-center text-base font-medium text-slate-400">
                  กดเหรียญด้านล่าง เพื่อทอนเงินให้ลูกค้า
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
                      title={`เอาออก 1 ${m.name}`}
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

          {/* ---------- ลิ้นชักเงินทอน ---------- */}
          <section className="mt-6" aria-label="ลิ้นชักเงิน">
            <h3 className="text-center text-lg font-bold text-slate-700">
              👇 กดเงินทอนจากลิ้นชัก (กดซ้ำได้หลายเหรียญ)
            </h3>
            <div className="mt-3 flex flex-wrap items-end justify-center gap-3 rounded-3xl bg-emerald-50 p-4 ring-4 ring-emerald-200">
              {usableMoney.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => pickMoney(m.id)}
                  className="jump-hover rounded-2xl bg-white p-2 shadow-md ring-2 ring-emerald-200 transition active:scale-90"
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

          {/* ---------- ปุ่มส่งทอน + feedback ---------- */}
          <section className="mt-6 text-center">
            {feedback?.kind === "correct" && (
              <p className="animate-celebrate text-2xl font-extrabold text-emerald-600">
                🎉 ทอนถูกต้อง! ลูกค้ายิ้มแป้น ได้ดาว 1 ดวง
              </p>
            )}
            {feedback?.kind === "over" && (
              <p className="text-xl font-bold text-orange-500">
                😱 ทอนเกินไปแล้ว! ร้านจะขาดทุนนะ เอาออกบ้างสิ
              </p>
            )}
            {feedback?.kind === "under" && (
              <p className="text-xl font-bold text-sky-600">
                🤔 ทอนยังไม่พอ ลูกค้าจะงอนนน ใส่เพิ่มหน่อย
              </p>
            )}
            <button
              type="button"
              onClick={handleGiveChange}
              disabled={feedback?.kind === "correct"}
              className="mt-4 rounded-full bg-emerald-600 px-10 py-4 text-2xl font-extrabold text-white shadow-lg shadow-emerald-300 ring-4 ring-emerald-200 transition hover:scale-105 hover:bg-emerald-500 disabled:opacity-50"
            >
              🧾 ส่งทอนเงิน!
            </button>
          </section>
        </>
      ) : (
        <p className="mt-10 text-center text-lg font-bold text-slate-400">พี่อั่งเปากำลังเตรียมร้าน...</p>
      )}
    </main>
  );
}
