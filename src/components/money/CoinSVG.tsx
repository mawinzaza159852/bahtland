import type { MoneyItem } from "@/lib/money";

/**
 * ขนาดสัมพันธ์ตามเหรียญจริง (มิลลิเมตร → สัดส่วน)
 * 25 สต. 16.0 · 50 สต. 18.0 · 1 บาท 20.0 · 2 บาท 21.5 · 5 บาท 24.0 · 10 บาท 26.0
 * เด็กจะได้เรียนรู้การแยกเหรียญจาก "ขนาด" เหมือนของจริง
 */
const RELATIVE: Record<string, number> = {
  "coin-25st": 0.62,
  "coin-50st": 0.69,
  "coin-1b": 0.77,
  "coin-2b": 0.83,
  "coin-5b": 0.92,
  "coin-10b": 1,
};

/** เหรียญบาทขึ้นไปมีขอบหยัก (เหรียญสตางค์ขอบเรียบ) */
const RIDGED = new Set(["coin-1b", "coin-2b", "coin-5b", "coin-10b"]);

interface CoinSVGProps {
  item: MoneyItem;
  /** ความกว้างพื้นฐาน (px) ของเหรียญใหญ่ที่สุด (10 บาท) */
  baseSize?: number;
  className?: string;
}

/** เหรียญไทยวาดสไตล์การ์ตูนสดใส (ปลอดลิขสิทธิ์) — ขนาดและขอบใกล้เคียงของจริง */
export default function CoinSVG({ item, baseSize = 88, className }: CoinSVGProps) {
  const rel = RELATIVE[item.id] ?? 0.8;
  const size = Math.round(baseSize * rel);
  const num = item.satang >= 100 ? item.satang / 100 : item.satang;
  const unit = item.satang >= 100 ? "บาท" : "สตางค์";
  const ridged = RIDGED.has(item.id);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={item.name}
    >
      {/* เงาใต้เหรียญ */}
      <ellipse cx="50" cy="90" rx="34" ry="7" fill="rgba(0,0,0,0.15)" />
      {/* ขอบหยักรอบนอก (เฉพาะเหรียญบาท) */}
      {ridged && (
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#9aa0a8"
          strokeWidth="5"
          strokeDasharray="2.5 2.5"
        />
      )}
      {/* ตัวเหรียญ */}
      <circle cx="50" cy="50" r="40" fill={item.bimetal ? "#dfe3e8" : item.color} stroke="#8a8f98" strokeWidth="4" />
      {item.bimetal && (
        <circle cx="50" cy="50" r="27" fill="#f4c95d" stroke="#c99a2e" strokeWidth="3" />
      )}
      {/* แสงสะท้อนมุมบน */}
      <path d="M28 30 A32 32 0 0 1 46 18" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="5" strokeLinecap="round" />
      {/* เส้นรอบใน */}
      <circle cx="50" cy="50" r={item.bimetal ? 21.5 : 33} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" strokeDasharray="3 3" />
      {/* มูลค่า */}
      <text
        x="50"
        y={item.bimetal ? "57" : "56"}
        textAnchor="middle"
        fontSize={item.bimetal ? 26 : 30}
        fontWeight="800"
        fill="#4b5563"
        fontFamily="var(--font-fun), sans-serif"
      >
        {num}
      </text>
      <text
        x="50"
        y={item.bimetal ? "70" : "73"}
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#6b7280"
        fontFamily="var(--font-fun), sans-serif"
      >
        {unit}
      </text>
    </svg>
  );
}
