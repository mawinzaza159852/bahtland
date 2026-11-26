# ทดสอบไฟล์ .bat บน Desktop — รันจริงแล้วเก็บ output (อ่านด้วย codepage 874)
# ใช้: powershell -File test_bat.ps1 "2-"     (pattern ชื่อไฟล์)
param([string]$Pattern = "2-")

$ErrorActionPreference = "Continue"
$desktop = [Environment]::GetFolderPath("Desktop")
$file = Get-ChildItem -LiteralPath $desktop -Filter "*.bat" | Where-Object { $_.Name -match "^$Pattern" } | Select-Object -First 1

if (-not $file) {
    Write-Host "ไม่พบไฟล์ .bat ที่ขึ้นต้นด้วย $Pattern"
    exit 1
}

Write-Host ("ทดสอบไฟล์: " + $file.Name)
Write-Host "----------------------------------------"

$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = "cmd.exe"
$psi.Arguments = "/c `"$($file.FullName)`""
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.UseShellExecute = $false
$psi.StandardOutputEncoding = [System.Text.Encoding]::GetEncoding(874)
$psi.StandardErrorEncoding = [System.Text.Encoding]::GetEncoding(874)
$psi.CreateNoWindow = $true

$proc = [System.Diagnostics.Process]::Start($psi)
# ป้อน Enter ให้คำสั่ง pause
$proc.StandardInput.WriteLine("")
$proc.StandardInput.Close()

$outTask = $proc.StandardOutput.ReadToEndAsync()
$errTask = $proc.StandardError.ReadToEndAsync()

# รอสูงสุด 25 วินาที (พอสำหรับ dev server บอก Ready)
if (-not $proc.WaitForExit(25000)) {
    Write-Host "(ยังทำงานอยู่ — ปิดเพื่อจบการทดสอบ)"
    try { $proc.Kill($true) } catch {}
}

$out = $outTask.Result
$err = $errTask.Result

$combined = $out + "`n--- STDERR ---`n" + $err
$dest = Join-Path "C:\Users\Acer\Desktop\bath\.claude" "bat_test_out.txt"
$combined | Out-File -FilePath $dest -Encoding UTF8
Write-Host "บันทึกผลไว้ที่: $dest"
