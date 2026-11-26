# อัปเดตเว็บ BahtLand ขึ้น GitHub → Vercel deploy อัตโนมัติ
# ไฟล์นี้ถูกเรียกจาก "2-อัปเดตเว็บ.bat" บน Desktop
# หมายเหตุ: ไฟล์นี้ต้องบันทึกเป็น UTF-8 **with BOM** เพื่อให้ข้อความไทยแสดงถูก

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

$projectDir = "C:\Users\Acer\Desktop\bath"
Set-Location -LiteralPath $projectDir

Write-Host "=================================================="
Write-Host "   BahtLand - อัปเดตเว็บขึ้นอินเทอร์เน็ต"
Write-Host "=================================================="
Write-Host ""

$status = git status --porcelain
if (-not $status) {
    Write-Host "ไม่มีการแก้ไขใหม่ - เว็บเป็นเวอร์ชันล่าสุดอยู่แล้ว"
    exit 0
}

Write-Host "ไฟล์ที่แก้ไข:"
git status --short
Write-Host ""

$msg = Read-Host "พิมพ์คำอธิบายสั้นๆ ว่าอัปเดตอะไร แล้วกด Enter"
if ([string]::IsNullOrWhiteSpace($msg)) {
    $msg = "อัปเดตเนื้อหา"
}

Write-Host ""
Write-Host "กำลังบันทึกและส่งขึ้นเว็บ..."
git add .
git commit -m $msg
git push

Write-Host ""
Write-Host "=================================================="
Write-Host "   ส่งขึ้นเว็บเรียบร้อย!"
Write-Host "   รอประมาณ 1 นาที แล้วเปิดดูได้ที่:"
Write-Host "   https://bahtland.vercel.app"
Write-Host "=================================================="
