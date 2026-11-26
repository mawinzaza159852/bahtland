# แปลงไฟล์ .bat บน Desktop จาก UTF-8 เป็น Windows-874 (codepage ไทย)
# เพราะ cmd.exe อ่านไฟล์ .bat ด้วย codepage ของระบบ ไม่ใช่ UTF-8
# ถ้าปล่อยเป็น UTF-8 ข้อความไทยจะเพี้ยนและคำสั่งจะพัง

$ErrorActionPreference = "Stop"
$desktop = [Environment]::GetFolderPath("Desktop")

$files = Get-ChildItem -LiteralPath $desktop -Filter "*.bat" |
    Where-Object { $_.Name -match "^\d+-" }

if (-not $files) {
    Write-Host "ไม่พบไฟล์ .bat ที่ต้องแปลงบน Desktop"
    exit 1
}

$thai = [System.Text.Encoding]::GetEncoding(874)

foreach ($f in $files) {
    $content = Get-Content -LiteralPath $f.FullName -Raw -Encoding UTF8
    [System.IO.File]::WriteAllText($f.FullName, $content, $thai)
    Write-Host ("แปลงแล้ว: " + $f.Name)
}
