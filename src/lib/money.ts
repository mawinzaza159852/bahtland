/**
 * ฟังก์ชันช่วยเหลือเกี่ยวกับเงิน (คำนวณ/แปลงหน่วย/ค้นหา)
 *
 * ⚠️ ข้อมูลเหรียญและธนบัตร (คำบรรยาย รูป สี) ย้ายไปอยู่ที่
 *    src/config/bahtland.ts แล้ว — แก้ข้อมูลที่ไฟล์นั้น
 *    ไฟล์นี้แก้เฉพาะเมื่อต้องการเพิ่มฟังก์ชันคำนวณใหม่เท่านั้น
 */

import { ALL_MONEY, type MoneyItem } from "@/config/bahtland";

export type { MoneyItem, MoneyKind, MoneySide } from "@/config/bahtland";
export { COINS, BANKNOTES, ALL_MONEY } from "@/config/bahtland";

/** แปลงสตางค์เป็นข้อความบาท/สตางค์ เช่น 1250 -> "12 บาท 50 สตางค์" */
export function satangToText(total: number): string {
  const baht = Math.floor(total / 100);
  const st = total % 100;
  const parts: string[] = [];
  if (baht > 0) parts.push(`${baht} บาท`);
  if (st > 0) parts.push(`${st} สตางค์`);
  return parts.join("") || "0 บาท";
}

/** แปลงสตางค์เป็นเลขทศนิยมบาท สำหรับแสดงผล เช่น 25 -> "0.25" */
export function satangToBahtString(total: number): string {
  const baht = Math.floor(total / 100);
  const st = total % 100;
  if (st === 0) return `${baht}`;
  return `${baht}.${st.toString().padStart(2, "0")}`;
}

/** ค้นหาเหรียญ/ธนบัตรจากรหัส เช่น "coin-1b" */
export function getMoneyById(id: string): MoneyItem | undefined {
  return ALL_MONEY.find((m) => m.id === id);
}
