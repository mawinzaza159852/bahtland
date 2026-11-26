import type { Metadata, Viewport } from "next";
import { Mali } from "next/font/google";
import { SITE } from "@/config/bahtland";
import "./globals.css";

/** ฟอนต์มาลี — ลายมือน่ารัก อ่านง่าย เหมาะกับเด็ก ป.2-3 */
const mali = Mali({
  variable: "--font-mali",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

/** ⚙️ ชื่อเว็บและคำอธิบาย อยู่ที่ src/config/bahtland.ts (หัวข้อ 1) */
export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${mali.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
