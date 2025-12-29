# PowerShell Execution Policy ve npm PATH Sorunu Çözümü

Write-Host "PowerShell Execution Policy ve npm PATH Sorunu Çözümü" -ForegroundColor Cyan
Write-Host ""

# 1. Execution Policy'yi kontrol et
Write-Host "1. Execution Policy kontrol ediliyor..." -ForegroundColor Yellow
$currentPolicy = Get-ExecutionPolicy -List
Write-Host "Mevcut Execution Policy:" -ForegroundColor Green
$currentPolicy | Format-Table

# 2. npm'in tam yolunu kontrol et
Write-Host "`n2. npm dosyası kontrol ediliyor..." -ForegroundColor Yellow
$npmPath = "C:\Program Files\nodejs\npm.cmd"
if (Test-Path $npmPath) {
    Write-Host "npm bulundu: $npmPath" -ForegroundColor Green
    
    # 3. PATH'e ekle (geçici olarak bu oturum için)
    Write-Host "`n3. PATH'e ekleniyor (bu oturum için)..." -ForegroundColor Yellow
    $nodePath = "C:\Program Files\nodejs"
    if ($env:PATH -notlike "*$nodePath*") {
        $env:PATH += ";$nodePath"
        Write-Host "PATH'e eklendi!" -ForegroundColor Green
    } else {
        Write-Host "PATH'te zaten var!" -ForegroundColor Green
    }
    
    # 4. npm'i test et
    Write-Host "`n4. npm test ediliyor..." -ForegroundColor Yellow
    try {
        $npmVersion = & npm --version
        Write-Host "npm çalışıyor! Versiyon: $npmVersion" -ForegroundColor Green
        
        # 5. Proje klasörüne git ve bağımlılıkları yükle
        Write-Host "`n5. Proje klasörüne gidiliyor..." -ForegroundColor Yellow
        $projectPath = "C:\Users\Lenovo\OneDrive\Desktop\depoRota"
        if (Test-Path $projectPath) {
            Set-Location $projectPath
            Write-Host "Proje klasörüne gidildi: $projectPath" -ForegroundColor Green
            
            Write-Host "`n6. Bağımlılıklar yükleniyor..." -ForegroundColor Yellow
            & npm install
            Write-Host "`nBağımlılıklar yüklendi!" -ForegroundColor Green
            Write-Host "`nŞimdi 'npm run dev' komutunu çalıştırabilirsiniz!" -ForegroundColor Cyan
        } else {
            Write-Host "Proje klasörü bulunamadı: $projectPath" -ForegroundColor Red
        }
    } catch {
        Write-Host "npm çalıştırılamadı: $_" -ForegroundColor Red
        Write-Host "`nAlternatif çözüm: 'C:\Program Files\nodejs\npm.cmd' komutunu kullanın" -ForegroundColor Yellow
    }
} else {
    Write-Host "npm bulunamadı: $npmPath" -ForegroundColor Red
    Write-Host "Node.js düzgün kurulmamış olabilir." -ForegroundColor Yellow
}

Write-Host "`n---" -ForegroundColor Cyan
Write-Host "Kalıcı çözüm için:" -ForegroundColor Yellow
Write-Host "1. PowerShell'i YÖNETİCİ OLARAK çalıştırın" -ForegroundColor White
Write-Host "2. Şu komutu çalıştırın:" -ForegroundColor White
Write-Host "   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser" -ForegroundColor Cyan
Write-Host "3. Sistem Ortam Değişkenlerine 'C:\Program Files\nodejs' yolunu ekleyin" -ForegroundColor White


