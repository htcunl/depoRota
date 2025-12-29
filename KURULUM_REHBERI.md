# Node.js Kurulum Rehberi

## Sorun
`npm` komutu tanınmıyor. Bu, Node.js'in sisteminizde yüklü olmadığı veya PATH'e eklenmediği anlamına gelir.

## Çözüm: Node.js Kurulumu

### Adım 1: Node.js İndirme

1. Tarayıcınızda şu adresi açın: **https://nodejs.org/**
2. **LTS (Long Term Support)** sürümünü indirin (önerilen)
3. İndirilen `.msi` dosyasını çalıştırın

### Adım 2: Kurulum

1. Kurulum sihirbazını açın
2. **"Next"** butonlarına tıklayarak ilerleyin
3. **ÖNEMLİ**: Kurulum sırasında **"Add to PATH"** seçeneğinin işaretli olduğundan emin olun
4. Kurulumu tamamlayın

### Adım 3: Kurulumu Doğrulama

PowerShell veya Command Prompt'u **yeniden açın** ve şu komutları çalıştırın:

```powershell
node --version
npm --version
```

Her iki komut da versiyon numarası göstermelidir (örneğin: `v20.10.0` ve `10.2.3`).

### Adım 4: Projeyi Çalıştırma

Node.js kurulduktan sonra, proje klasöründe şu komutları çalıştırın:

```powershell
npm install
npm run dev
```

## Alternatif: Node.js Zaten Yüklüyse

Eğer Node.js daha önce yüklediyseniz ama hala çalışmıyorsa:

1. **PowerShell'i Yönetici Olarak Çalıştırın**
2. Node.js'in kurulu olup olmadığını kontrol edin:
   ```powershell
   where.exe node
   ```
3. Eğer bir yol gösteriyorsa, PATH'e eklenmemiş olabilir
4. Sistem değişkenlerini kontrol edin:
   - Windows tuşu + R
   - `sysdm.cpl` yazın ve Enter'a basın
   - "Gelişmiş" sekmesi → "Ortam Değişkenleri"
   - "Path" değişkenine Node.js yolunu ekleyin

## Hızlı Kontrol

PowerShell'de şu komutu çalıştırarak Node.js'in kurulu olup olmadığını kontrol edebilirsiniz:

```powershell
Get-Command node -ErrorAction SilentlyContinue
```

Eğer hiçbir şey döndürmüyorsa, Node.js yüklü değildir.

## Yardım

Kurulum sırasında sorun yaşarsanız:
- Node.js resmi dokümantasyonu: https://nodejs.org/en/docs/
- Node.js GitHub: https://github.com/nodejs/node


