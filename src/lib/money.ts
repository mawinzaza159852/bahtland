export type MoneyKind = "coin" | "banknote";
export type MoneySide = "front" | "back";

export interface MoneyItem {
  id: string;
  kind: MoneyKind;
  /** มูลค่าเป็นสตางค์ (1 บาท = 100) — ใช้เลขจำนวนเต็มเพื่อความแม่นยำ */
  satang: number;
  /** ข้อความมูลค่าสั้นๆ เช่น "25 สต." "5 บาท" */
  label: string;
  /** ชื่อเต็ม เช่น "เหรียญ 25 สตางค์" */
  name: string;
  /** สีหลักของเงิน (ใช้วาด SVG และตกแต่ง UI) */
  color: string;
  /** เหรียญสองสี เช่น 10 บาท */
  bimetal?: boolean;
  /** ไฟล์ภาพถ่ายจริง (ถ้าไม่มี จะวาดด้วย SVG การ์ตูนแทน) */
  images: Partial<Record<MoneySide, string>>;
  /** คำบรรยายสำหรับปุ่มฟังเสียง ด้านหน้า */
  descFront: string;
  /** คำบรรยายสำหรับปุ่มฟังเสียง ด้านหลัง */
  descBack: string;
}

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

export const COINS: MoneyItem[] = [
  {
    id: "coin-25st",
    kind: "coin",
    satang: 25,
    label: "25 สต.",
    name: "เหรียญ 25 สตางค์",
    color: "#d3d7dd",
    images: { front: "/images/money/coin-25st-front.jpg", back: "/images/money/coin-25st-back.jpg" },
    descFront:
      "นี่คือเหรียญยี่สิบห้าสตางค์ ทำจากสแตนเลส สีเงินเงา มันเล็กที่สุดในบรรดาเหรียญที่ใช้กันอยู่ ด้านหน้ามีสัญลักษณ์ประจำรัชกาล ค่าเท่ากับหนึ่งในสี่ของหนึ่งบาท",
    descBack:
      "ด้านหลังเหรียญยี่สิบห้าสตางค์ มีสัญลักษณ์ประจำจังหวัดกำแพงเพชร ถ้าเรามีเหรียญนี้สี่เหรียญ ก็จะซื้อของราคาหนึ่งบาทได้เลย",
  },
  {
    id: "coin-50st",
    kind: "coin",
    satang: 50,
    label: "50 สต.",
    name: "เหรียญ 50 สตางค์",
    color: "#bfc7d1",
    images: { front: "/images/money/coin-50st-front.jpg", back: "/images/money/coin-50st-back.jpg" },
    descFront:
      "นี่คือเหรียญห้าสิบสตางค์ ทำจากสแตนเลส ใหญ่กว่าเหรียญยี่สิบห้าสตางค์นิดหน่อย ค่าเท่ากับครึ่งบาท ใช้ซื้อลูกอมหรือขนมถูกๆ ได้",
    descBack:
      "ด้านหลังเหรียญห้าสิบสตางค์ มีสัญลักษณ์ประจำจังหวัดเพชรบุรี ถ้ามีเหรียญนี้สองเหรียว ก็เท่ากับหนึ่งบาท",
  },
  {
    id: "coin-1b",
    kind: "coin",
    satang: 100,
    label: "1 บาท",
    name: "เหรียญ 1 บาท",
    color: "#e4e8ec",
    images: { front: "/images/money/coin-1b-front.jpg", back: "/images/money/coin-1b-back.jpg" },
    descFront:
      "นี่คือเหรียญหนึ่งบาท เหรียญที่เราคุ้นเคยที่สุด ด้านหน้ามีสัญลักษณ์ประจำรัชกาล ทำจากโลหะสีเงิน ใช้ซื้อขนมหรือโทรศัพท์เครื่องใดก็ได้",
    descBack:
      "ด้านหลังเหรียญหนึ่งบาท เป็นรูปวัดพระศรีรัตนศาสดาราม อยู่ในพระบรมมหาราชวัง กรุงเทพมหานคร",
  },
  {
    id: "coin-2b",
    kind: "coin",
    satang: 200,
    label: "2 บาท",
    name: "เหรียญ 2 บาท",
    color: "#d9d5c5",
    images: {},
    descFront:
      "นี่คือเหรียญสองบาท หน้าตาคล้ายเหรียญหนึ่งบาทมาก แต่ค่ามากกว่าเป็นสองเท่า ลองสังเกตขอบเหรียญ จะพบว่าแตกต่างกัน",
    descBack:
      "ด้านหลังเหรียญสองบาท มีดอกพุทธรักษา ดอกไม้สวยๆ ที่หมุนตามแสงแดด ถ้ามีเหรียญนี้หนึ่งเหรียญ เท่ากับมีสองบาทพอดี",
  },
  {
    id: "coin-5b",
    kind: "coin",
    satang: 500,
    label: "5 บาท",
    name: "เหรียญ 5 บาท",
    color: "#c8c5bb",
    images: {},
    descFront:
      "นี่คือเหรียญห้าบาท เหรียญสีเงินที่ใหญ่กว่าเหรียญหนึ่งบาท หนักและหนากว่าด้วย ใช้ซื้อน้ำดื่มหรือขนมกินอิ่มๆ ได้",
    descBack:
      "ด้านหลังเหรียญห้าบาท มีรูปช้างไทยพร้อมดอกไม้ เหรียญห้าบาทมีค่าเท่ากับเหรียญหนึ่งบาทห้าเหรียญ",
  },
  {
    id: "coin-10b",
    kind: "coin",
    satang: 1000,
    label: "10 บาท",
    name: "เหรียญ 10 บาท",
    color: "#e8ebee",
    bimetal: true,
    images: { front: "/images/money/coin-10b-front.jpg" },
    descFront:
      "นี่คือเหรียญสิบบาท เหรียญสองสีสวยงาม วงนอกเป็นสีเงิน วงในเป็นสีทอง เป็นเหรียญที่มีค่ามากที่สุดในบรรดาเหรียญไทย",
    descBack:
      "ด้านหลังเหรียญสิบบาท มีพระบรมฉายาลักษณ์ในพระบาทสมเด็จพระปกเกล้าเจ้าอยู่หัว รัชกาลที่เจ็ด เหรียญหนึ่งเหรียญซื้อข้าวมันไก่ได้หนึ่งจาน",
  },
];

export const BANKNOTES: MoneyItem[] = [
  {
    id: "note-20b",
    kind: "banknote",
    satang: 2000,
    label: "20 บาท",
    name: "ธนบัตร 20 บาท",
    color: "#2e9e44",
    images: { front: "/images/money/note-20b-front.jpg", back: "/images/money/note-20b-back.jpg" },
    descFront:
      "นี่คือธนบัตรยี่สิบบาท ธนบัตรสีเขียว เป็นธนบัตรที่มีค่าน้อยที่สุดของไทย ด้านหน้ามีพระบรมฉายาลักษณ์ของพระบาทสมเด็จพระเจ้าอยู่หัว",
    descBack:
      "ด้านหลังธนบัตรยี่สิบบาท มีรูปพระบาทสมเด็จพระจุลจอมเกล้าเจ้าอยู่หัว รัชกาลที่ห้า กำลังทรงพระอักษร ที่พระที่นั่ง",
  },
  {
    id: "note-50b",
    kind: "banknote",
    satang: 5000,
    label: "50 บาท",
    name: "ธนบัตร 50 บาท",
    color: "#2273c2",
    images: { front: "/images/money/note-50b-front.png", back: "/images/money/note-50b-back.png" },
    descFront:
      "นี่คือธนบัตรห้าสิบบาท ธนบัตรสีฟ้า มีค่าเท่ากับเหรียญสิบบาทห้าเหรียญ ใช้ซื้อของได้หลายอย่างเลย",
    descBack:
      "ด้านหลังธนบัตรห้าสิบบาท มีรูปท้าวสุรนารี วีรสตรีแห่งเมืองโคราช และรูปพระธาตุนาถใหญ่ จังหวัดนครราชสีมา",
  },
  {
    id: "note-100b",
    kind: "banknote",
    satang: 10000,
    label: "100 บาท",
    name: "ธนบัตร 100 บาท",
    color: "#d23b3b",
    images: { front: "/images/money/note-100b-front.png", back: "/images/money/note-100b-back.png" },
    descFront:
      "นี่คือธนบัตรหนึ่งร้อยบาท ธนบัตรสีแดง ด้านหน้ามีพระบรมฉายาลักษณ์ของพระบาทสมเด็จพระเจ้าอยู่หัว เป็นธนบัตรที่พ่อแม่ใช้ซื้อของกันบ่อยมาก",
    descBack:
      "ด้านหลังธนบัตรหนึ่งร้อยบาท มีรูปพระบาทสมเด็จพระจุลจอมเกล้าเจ้าอยู่หัว รัชกาลที่ห้า ทรงล่าเสือพร้อมด้วยพระราชโอรส",
  },
  {
    id: "note-500b",
    kind: "banknote",
    satang: 50000,
    label: "500 บาท",
    name: "ธนบัตร 500 บาท",
    color: "#8e44ad",
    images: { front: "/images/money/note-500b-front.png", back: "/images/money/note-500b-back.png" },
    descFront:
      "นี่คือธนบัตรห้าร้อยบาท ธนบัตรสีม่วง มีค่ามากพอสำหรับซื้อของชิ้นใหญ่ๆ หรือออมไว้เป็นเงินก้อน",
    descBack:
      "ด้านหลังธนบัตรห้าร้อยบาท มีรูปพระบาทสมเด็จพระจอมเกล้าเจ้าอยู่หัว รัชกาลที่สี่ ทรงเล่นสเก็ตน้ำแข็งกับพระราชโอรส",
  },
  {
    id: "note-1000b",
    kind: "banknote",
    satang: 100000,
    label: "1000 บาท",
    name: "ธนบัตร 1000 บาท",
    color: "#5d6d7e",
    images: { front: "/images/money/note-1000b-front.png", back: "/images/money/note-1000b-back.png" },
    descFront:
      "นี่คือธนบัตรหนึ่งพันบาท ธนบัตรสีเทาอมเขียว เป็นธนบัตรที่มีค่ามากที่สุดของไทย เท่ากับเหรียญสิบบาทถึงร้อยเหรียญ",
    descBack:
      "ด้านหลังธนบัตรหนึ่งพันบาท มีรูปพระบาทสมเด็จพระจุลจอมเกล้าเจ้าอยู่หัว รัชกาลที่ห้า ประทับ ณ พระที่นั่งในพระบรมมหาราชวัง",
  },
];

export const ALL_MONEY: MoneyItem[] = [...COINS, ...BANKNOTES];

export function getMoneyById(id: string): MoneyItem | undefined {
  return ALL_MONEY.find((m) => m.id === id);
}
