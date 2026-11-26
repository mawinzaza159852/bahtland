import Image from "next/image";
import type { MoneyItem, MoneySide } from "@/lib/money";
import BanknoteSVG from "./BanknoteSVG";
import CoinSVG from "./CoinSVG";

interface MoneyIconProps {
  item: MoneyItem;
  side?: MoneySide;
  /** ความกว้างพื้นฐาน (px) */
  size?: number;
  /**
   * true = ใช้ภาพถ่ายจริง (ถ้ามี) — ใช้ในหน้ารายละเอียดพิพิธภัณฑ์
   * false (ค่าเริ่มต้น) = ใช้ภาพวาดการ์ตูน ชัดเจนและสไตล์เดียวกันทั้งแอป
   */
  preferPhoto?: boolean;
  className?: string;
}

/**
 * แสดงรูปเงิน: ค่าเริ่มต้นใช้ภาพวาดการ์ตูน (เด็กเห็นเลขและสีชัดเจน)
 * ตั้ง preferPhoto เพื่อใช้ภาพถ่ายจริงจาก Wikimedia Commons
 * ครู/ผู้ปกครองสามารถแทนที่ไฟล์ใน public/images/money ด้วยภาพถ่ายเงินจริงของห้องเรียนได้ทันที
 */
export default function MoneyIcon({
  item,
  side = "front",
  size = 120,
  preferPhoto = false,
  className,
}: MoneyIconProps) {
  const img = item.images[side];

  if (preferPhoto && img) {
    const w = size;
    const h = item.kind === "coin" ? Math.round(size * 0.75) : Math.round(size * 0.5);
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-white shadow-md ring-4 ${className}`}
        style={{ width: w, height: h, boxShadow: `0 4px 12px ${item.color}55` }}
      >
        <Image src={img} alt={`ภาพถ่ายจริง ${item.name}`} fill sizes={`${size}px`} className="object-cover" />
      </div>
    );
  }

  if (item.kind === "coin") {
    return <CoinSVG item={item} baseSize={Math.round(size * 0.88)} className={className} />;
  }
  return <BanknoteSVG item={item} width={size} className={className} />;
}
