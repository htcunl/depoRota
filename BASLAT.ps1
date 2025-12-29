# Depo Rota Optimizasyonu - Sunucu Başlatma Scripti

Write-Host "Depo Rota Optimizasyonu - Sunucu Başlatılıyor..." -ForegroundColor Cyan
Write-Host ""

# PATH'e Node.js ekle
$env:PATH += ";C:\Program Files\nodejs"

# Proje klasörüne git
Set-Location $PSScriptRoot

# npm run dev komutunu çalıştır
Write-Host "Geliştirme sunucusu başlatılıyor..." -ForegroundColor Yellow
Write-Host "Tarayıcıda http://localhost:5173 adresini açın" -ForegroundColor Green
Write-Host "Sunucuyu durdurmak için Ctrl+C tuşlarına basın" -ForegroundColor Yellow
Write-Host ""

npm run dev

