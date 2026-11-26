"use client";

import { useEffect, useState } from "react";
import { isSpeechSupported, speak, stopSpeaking } from "@/lib/speech";

interface SpeakButtonProps {
  text: string;
  /** ข้อความบนปุ่ม */
  label?: string;
  className?: string;
}

/** ปุ่มฟังเสียงพากย์บรรยาย (Web Speech API ภาษาไทย) */
export default function SpeakButton({ text, label = "ฟังเสียงบรรยาย", className }: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(isSpeechSupported());
    return () => stopSpeaking();
  }, []);

  const handleClick = () => {
    if (speak(text)) {
      setSpeaking(true);
      // ประมาณเวลาอ่าน: อักขระไทย ~11 ตัวต่อวินาที (rate 0.92)
      const ms = Math.min(30000, 1200 + text.length * 90);
      window.setTimeout(() => setSpeaking(false), ms);
    } else {
      setSupported(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!supported}
      className={`inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-base font-bold text-amber-950 shadow-md transition hover:bg-amber-300 hover:shadow-lg active:scale-95 disabled:opacity-50 ${
        speaking ? "animate-pulse ring-4 ring-amber-200" : ""
      } ${className ?? ""}`}
    >
      <span className={speaking ? "animate-bounce" : ""}>{speaking ? "🔊" : "🔈"}</span>
      {label}
    </button>
  );
}
