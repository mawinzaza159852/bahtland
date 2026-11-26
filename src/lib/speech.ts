/** Helper สำหรับ Web Speech API — พากย์เสียงภาษาไทย */

let cachedVoices: SpeechSynthesisVoice[] = [];

/** โหลดรายการเสียง (ต้องเรียกหลัง voiceschanged บางเบราว์เซอร์) */
function getVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

/** เลือกเสียงภาษาไทยถ้าเครื่องมี */
export function findThaiVoice(): SpeechSynthesisVoice | undefined {
  return getVoices().find((v) => v.lang.toLowerCase().startsWith("th"));
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** เตรียมระบบเสียง (แตะครั้งแรกเพื่อโหลดรายชื่อเสียงบน Chrome) */
export function warmUpSpeech(): void {
  if (!isSpeechSupported()) return;
  getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = [];
    getVoices();
  };
}

/** พูดข้อความภาษาไทย คืน true ถ้าสั่งพูดสำเร็จ */
export function speak(text: string, opts?: { rate?: number }): boolean {
  if (!isSpeechSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const thai = findThaiVoice();
    if (thai) u.voice = thai;
    u.lang = "th-TH";
    u.rate = opts?.rate ?? 0.92; // พูดช้าหน่อยให้เด็กตามทัน
    u.pitch = 1.1; // เสียงสดใสหน่อย
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}

/** หยุดเสียงทันที */
export function stopSpeaking(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}
