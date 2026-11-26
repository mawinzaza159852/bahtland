import type { MoneyItem } from "@/lib/money";

interface BanknoteSVGProps {
  item: MoneyItem;
  /** ความกว้าง (px) */
  width?: number;
  className?: string;
}

/** ธนบัตรไทยวาดสไตล์การ์ตูนสดใส — สีตามมูลค่าจริง เด็กจำแนกได้จากสีและตัวเลข */
export default function BanknoteSVG({ item, width = 150, className }: BanknoteSVGProps) {
  const h = Math.round(width * 0.5);
  const baht = item.satang / 100;

  return (
    <svg
      width={width}
      height={h}
      viewBox="0 0 160 80"
      className={className}
      role="img"
      aria-label={item.name}
    >
      {/* เงา */}
      <rect x="6" y="6" width="154" height="76" rx="7" fill="rgba(0,0,0,0.15)" />
      {/* ตัวธนบัตร */}
      <rect x="3" y="2" width="154" height="74" rx="7" fill={item.color} stroke="rgba(0,0,0,0.25)" strokeWidth="1.5" />
      {/* ลายวงกลมโปร่ง */}
      <circle cx="118" cy="40" r="26" fill="rgba(255,255,255,0.16)" />
      <circle cx="118" cy="40" r="19" fill="rgba(255,255,255,0.14)" />
      {/* แถบขอบล่าง */}
      <rect x="3" y="64" width="154" height="12" rx="4" fill="rgba(255,255,255,0.22)" />
      {/* มูลค่า */}
      <text
        x="16"
        y="40"
        fontSize={baht >= 1000 ? 24 : 28}
        fontWeight="800"
        fill="#ffffff"
        fontFamily="var(--font-fun), sans-serif"
      >
        {baht.toLocaleString("th-TH")}
      </text>
      <text
        x="16"
        y="56"
        fontSize="13"
        fontWeight="700"
        fill="rgba(255,255,255,0.9)"
        fontFamily="var(--font-fun), sans-serif"
      >
        บาท
      </text>
      {/* ตรากลาง — ดอกจันสไตล์ธนบัตรไทย */}
      <g transform="translate(118 40)" fill="rgba(255,255,255,0.95)">
        <circle r="3" />
        <g stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round">
          <line x1="0" y1="-12" x2="0" y2="-5" />
          <line x1="0" y1="12" x2="0" y2="5" />
          <line x1="-12" y1="0" x2="-5" y2="0" />
          <line x1="12" y1="0" x2="5" y2="0" />
          <line x1="-8.5" y1="-8.5" x2="-3.5" y2="-3.5" />
          <line x1="8.5" y1="-8.5" x2="3.5" y2="-3.5" />
          <line x1="-8.5" y1="8.5" x2="-3.5" y2="3.5" />
          <line x1="8.5" y1="8.5" x2="3.5" y2="3.5" />
        </g>
      </g>
    </svg>
  );
}
