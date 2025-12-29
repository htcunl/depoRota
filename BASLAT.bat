@echo off
chcp 65001 >nul
echo ========================================
echo Depo Rota Optimizasyonu - Sunucu Başlatılıyor...
echo ========================================
echo.

REM PATH'e Node.js ekle
set "PATH=%PATH%;C:\Program Files\nodejs"

REM Proje klasörüne git
cd /d "%~dp0"

REM Node.js kontrolü
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [HATA] Node.js bulunamadı!
    echo Lütfen Node.js'in kurulu olduğundan emin olun.
    echo Node.js yolu: C:\Program Files\nodejs
    pause
    exit /b 1
)

REM npm kontrolü
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [HATA] npm bulunamadı!
    echo PATH'e Node.js eklenmemiş olabilir.
    pause
    exit /b 1
)

echo [OK] Node.js ve npm bulundu
echo.
echo Geliştirme sunucusu başlatılıyor...
echo Tarayıcıda http://localhost:5173 adresini açın
echo Sunucuyu durdurmak için Ctrl+C tuşlarına basın
echo.
echo ========================================
echo.

REM npm run dev komutunu çalıştır
call npm run dev

pause

