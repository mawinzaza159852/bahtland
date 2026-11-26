import Link from "next/link";
import StarBar from "@/components/StarBar";
import { ZONES } from "@/config/bahtland";

/** ⚙️ ชื่อและคำโปรย 4 โซน อยู่ที่ src/config/bahtland.ts (หัวข้อ 6) */

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-10">
      {/* แถบดาวมุมขวาบน */}
      <div className="flex justify-end">
        <StarBar />
      </div>

      {/* ชื่อเกม */}
      <header className="mt-4 text-center">
        <div className="animate-floaty text-6xl sm:text-7xl" aria-hidden>
          👑💰🏦
        </div>
        <h1 className="mt-2 text-4xl font-bold text-sky-700 sm:text-6xl">
          BahtLand
        </h1>
        <p className="mt-2 text-xl font-semibold text-slate-600 sm:text-2xl">
          ผจญภัยดินแดนเงินตราไทย 🇹🇭
        </p>
        <p className="mx-auto mt-3 max-w-xl text-base text-slate-500 sm:text-lg">
          ยินดีต้อนรับน้องๆ ชั้น ป.2-ป.3! มาเที่ยวทั้ง 4 โซน เรียนรู้เรื่องเงินบาท
          แล้วเก็บดาวให้เต็มท้องฟ้ากันเถอะ
        </p>
      </header>

      {/* แผนที่ 4 โซน */}
      <section className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2" aria-label="แผนที่ 4 โซนของ BahtLand">
        {ZONES.map((z) => (
          <Link
            key={z.href}
            href={z.href}
            className={`kid-card jump-hover group relative block bg-white/70 p-6 text-center ${z.border} ${z.bg}`}
          >
            <span
              className={`absolute -top-4 -left-3 flex h-10 w-10 rotate-[-8deg] items-center justify-center rounded-full text-lg font-bold text-white shadow-md ${z.badge}`}
              aria-hidden
            >
              {z.num}
            </span>
            <div className="text-6xl transition group-hover:scale-110" aria-hidden>
              {z.emoji}
            </div>
            <h2 className="mt-3 text-2xl font-bold text-slate-800">{z.title}</h2>
            <p className="mt-2 text-base font-medium text-slate-600">{z.desc}</p>
            <span className="mt-4 inline-block rounded-full bg-white px-5 py-1.5 text-sm font-bold text-slate-600 shadow-sm ring-2 ring-slate-200">
              เริ่มเลย! ▶
            </span>
          </Link>
        ))}
      </section>

      <footer className="mt-12 pb-6 text-center text-sm text-slate-400">
        <p>
          BahtLand — สื่อการศึกษาเพื่อการเรียนรู้คณิตศาสตร์และทักษะชีวิต 🌟
        </p>
        <p className="mt-1">
          ภาพเหรียญและธนบัตรจาก Wikimedia Commons · ธนบัตรบางชุดเป็นภาพวาดการ์ตูน
        </p>
      </footer>
    </main>
  );
}
