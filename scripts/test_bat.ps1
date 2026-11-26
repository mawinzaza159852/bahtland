# ทดสอบไฟล์ .bat บน Desktop — รันจริงแล้วเก็บ output
# ใช้: powershell -File test_bat.ps1 -Pattern "2-" -Encoding UTF8
#   -Pattern  : ชื่อไฟล์ขึ้นต้นด้วยอะไร (เช่น "1-", "2-")
#   -Encoding : UTF8 (ค่าเริ่มต้น) หรือ 874 ตามชนิดของ output
param(
    [string]$Pattern = "2-",
    [string]$Encoding = "UTF8"
)

$ErrorActionPreference = "Continue"
$desktop = [Environment]::GetFolderPath("Desktop")
$file = Get-ChildItem -LiteralPath $desktop -Filter "*.bat" |
    Where-Object { $_.Name -match "^$Pattern" } | Select-Object -First 1

if (-not $file) {
    Write-Host "ไม่พบไฟล์ .bat ที่ขึ้นต้นด้วย $Pattern"
    exit 1
}
Write-Host ("ทดสอบ: " + $file.Name)

$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = "cmd.exe"
$psi.Arguments = "/c `"$($file.FullName)`""
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true

$enc = if ($Encoding -eq "874") { [System.Text.Encoding]::GetEncoding(874) } else { [System.Text.Encoding]::UTF8 }
$psi.StandardOutputEncoding = $enc
$psi.StandardErrorEncoding = $enc

$proc = [System.Diagnostics.Process]::Start($psi)
$proc.StandardInput.WriteLine("")
$proc.StandardInput.Close()

$outTask = $proc.StandardOutput.ReadToEndAsync()
$errTask = $proc.StandardError.ReadToEndAsync()

# รอ 15 วินาที — ถ้ายังไม่จบ (เช่น dev server) ให้ตรวจเว็บแล้วปิด
if (-not $proc.WaitForExit(15000)) {
    Start-Sleep -Seconds 3
    try {
        $r = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing -TimeoutSec 10
        Write-Host ("ตรวจเว็บ http://localhost:3000 => HTTP " + $r.StatusCode)
    } catch {
        Write-Host ("ตรวจเว็บไม่สำเร็จ: " + $_.Exception.Message)
    }
    try { $proc.Kill($true) } catch {}
}

$combined = $outTask.Result + "`n--- STDERR ---`n" + $errTask.Result
$dest = "C:\Users\Acer\Desktop\bath\.claude\bat_test_out.txt"
$combined | Out-File -FilePath $dest -Encoding UTF8
Write-Host "บันทึกผลไว้ที่: $dest"
