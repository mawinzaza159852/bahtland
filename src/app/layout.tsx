import type { Metadata, Viewport } from "next";
import { Mali } from "next/font/google";
import "./globals.css";

/** ฟอนต์มาลี — ลายมือน่ารัก อ่านง่าย เหมาะกับเด็ก ป.2-3 */
const mali = Mali({
  variable: "--font-mali",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BahtLand: ผจญภัยดินแดนเงินตราไทย",
  description:
    "เกมการศึกษาสำหรับน้องๆ ชั้น ป.2-ป.3 รู้จักเหรียญและธนบัตรไทย ฝึกจ่ายเงิน ฝึกทอนเงิน และสะสมดาวความสำเร็จ",
};

export const viewport: Viewport = {
  themeColor: "#38bdf8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${mali.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
