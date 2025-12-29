# PowerShell ve npm Kalıcı Çözüm

## Sorun
PowerShell'de `npm` komutu çalışmıyor çünkü:
1. Node.js PATH'e eklenmemiş
2. PowerShell execution policy sorunu olabilir

## Geçici Çözüm (Mevcut Oturum İçin)
Şu anda PATH'e geçici olarak eklendi. Bu oturumda npm çalışacak.

## Kalıcı Çözüm

### Yöntem 1: PATH'i Sistem Değişkenlerine Ekleme (Önerilen)

1. **Windows tuşu + R** basın
2. `sysdm.cpl` yazın ve Enter'a basın
3. **"Gelişmiş"** sekmesine gidin
4. **"Ortam Değişkenleri"** butonuna tıklayın
5. **"Sistem değişkenleri"** bölümünde **"Path"** değişkenini seçin
6. **"Düzenle"** butonuna tıklayın
7. **"Yeni"** butonuna tıklayın
8. Şu yolu ekleyin: `C:\Program Files\nodejs`
9. **"Tamam"** butonlarına tıklayarak kapatın
10. **PowerShell'i kapatıp yeniden açın**

### Yöntem 2: PowerShell Execution Policy (Gerekirse)

Eğer hala script çalıştırma hatası alıyorsanız:

1. **PowerShell'i YÖNETİCİ OLARAK** çalıştırın (sağ tık → Yönetici olarak çalıştır)
2. Şu komutu çalıştırın:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```
3. **Y** yazıp Enter'a basın

### Yöntem 3: Her Oturumda Otomatik PATH Ekleme

PowerShell profil dosyanıza şunu ekleyebilirsiniz:

1. PowerShell'de şu komutu çalıştırın:
   ```powershell
   notepad $PROFILE
   ```
2. Dosya açılırsa, şu satırı ekleyin:
   ```powershell
   $env:PATH += ";C:\Program Files\nodejs"
   ```
3. Dosyayı kaydedin
4. PowerShell'i yeniden başlatın

Eğer dosya bulunamadı hatası alırsanız, önce profil dosyasını oluşturun:
```powershell
New-Item -Path $PROFILE -Type File -Force
```

## Doğrulama

PowerShell'i **yeniden açtıktan sonra** şu komutları çalıştırın:

```powershell
node --version
npm --version
```

Her ikisi de versiyon numarası göstermelidir.

## Not

- PATH değişikliği yaptıktan sonra **mutlaka PowerShell'i kapatıp yeniden açın**
- Yönetici olarak çalıştırmak gerekebilir
- Sistem değişkenlerini değiştirmek için yönetici yetkisi gerekir


