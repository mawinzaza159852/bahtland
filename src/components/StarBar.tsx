"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";

/** แถบแสดงดาวและเหรียญสะสม ติดบนหน้าทุกโซน */
export default function StarBar() {
  const { stars, coins } = useProgress();

  return (
    <Link
      href="/rewards"
      className="inline-flex items-center gap-3 rounded-full bg-white/90 px-4 py-2 shadow-md ring-2 ring-amber-300 backdrop-blur transition hover:scale-105"
      aria-label="ไปมุมสะสมความสำเร็จ"
    >
      <span className="text-xl" aria-hidden>
        ⭐
      </span>
      <span className="text-lg font-extrabold text-amber-600">{stars}</span>
      <span className="mx-1 h-5 w-px bg-amber-200" aria-hidden />
      <span className="text-xl" aria-hidden>
        🪙
      </span>
      <span className="text-lg font-extrabold text-yellow-700">{coins}</span>
    </Link>
  );
}
