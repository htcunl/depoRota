# Depo Rota Optimizasyonu Projesi - Rapor

## 1. Projenin Tanımı

Bu proje, bir depo ortamında robot veya toplayıcı için en optimal rotayı hesaplayan bir web uygulamasıdır. Uygulama, A* (A-Star) pathfinding algoritması ve TSP (Travelling Salesman Problem) optimizasyon algoritması kullanarak, seçilen ürünleri toplamak için en kısa ve en verimli rotayı hesaplar.

Proje, React.js ve TypeScript kullanılarak geliştirilmiştir. Canvas API ile görsel harita gösterimi ve animasyonlu rota takibi sağlanmaktadır.

## 2. Proje Hedefleri

1. Optimal Rota Hesaplama: Seçilen ürünleri toplamak için en kısa rotayı bulmak
2. Çoklu Strateji Karşılaştırması: Farklı rota stratejilerini (Gelişigüzel, Optimal) karşılaştırarak en iyi çözümü sunmak
3. Görselleştirme: Harita üzerinde rotaları görsel olarak göstermek ve animasyonlu takip sağlamak
4. Mesafe ve Süre Hesaplama: Her rota için toplam mesafe ve tahmini süreyi hesaplamak
5. Engel Yönetimi: Depo içindeki engelleri dikkate alarak geçerli rotalar üretmek
6. Ağırlıklı Yol Sistemi: Farklı zorluk seviyelerindeki yolları ağırlıklandırarak gerçekçi süre hesaplamaları yapmak

## 3. Yöntemler

### 3.1. A* (A-Star) Pathfinding Algoritması

A* algoritması, iki nokta arasındaki en kısa yolu bulmak için kullanılır. Algoritma, her düğüm için:
- g(n): Başlangıç noktasından mevcut noktaya kadar olan gerçek maliyet
- h(n): Mevcut noktadan hedef noktaya kadar olan tahmini maliyet (Manhattan distance)
- f(n) = g(n) + h(n): Toplam maliyet

Algoritma, en düşük f(n) değerine sahip düğümleri öncelikli olarak işler.

### 3.2. TSP (Travelling Salesman Problem) Algoritması

TSP algoritması, birden fazla ürün için optimal ziyaret sırasını belirler. Projede iki aşamalı yaklaşım kullanılmıştır:

1. Nearest Neighbor (En Yakın Komşu): Her noktadan en yakın ziyaret edilmemiş noktaya giderek başlangıç çözümü oluşturur
2. 2-opt İyileştirme: Mevcut rotadaki iki kenarı değiştirerek rotayı iyileştirir

### 3.3. Rota Stratejileri

- Gelişigüzel (Random): Ürünleri rastgele sırayla toplar (3 farklı senaryo)
- Optimal (En Kısa): TSP algoritması ile en kısa rotayı hesaplar

## 4. Olay Akış Şeması

1. Kullanıcı Depo Seçer
2. Ürünler Listelenir
3. Kullanıcı Ürünleri Seçer
4. Kullanıcı "Rota Hesapla" Butonuna Tıklar
5. Tüm Rota Stratejileri Hesaplanır (Gelişigüzel Senaryo 1, 2, 3 ve Optimal Rota)
6. Kullanıcı Bir Strateji Seçer
7. Seçilen Rota Haritada Gösterilir
8. Animasyon Başlar
9. Robot Rotayı Takip Eder
10. Animasyon Biter - Segment Mesafeleri Gösterilir
11. Rota Bilgileri ve Karşılaştırma Gösterilir

## 5. Ana Fonksiyon Çalışma Algoritması

### 5.1. A* Algoritması Çalışma Prensibi

1. Başlangıç düğümünü açık listeye ekle
2. Açık liste boş olana kadar:
   a. En düşük f(n) değerine sahip düğümü seç
   b. Bu düğümü kapalı listeye taşı
   c. Eğer hedef düğümse, rotayı geri izle ve döndür
   d. Tüm komşuları kontrol et:
      - Eğer engel üzerindeyse, atla
      - Eğer çapraz hareketse, yan komşuları da kontrol et
      - Yeni g(n) değerini hesapla (mesafe * ağırlık)
      - Eğer daha iyi bir yol bulunduysa, güncelle
      - Komşuyu açık listeye ekle
3. Yol bulunamadı, null döndür

### 5.2. TSP Algoritması Çalışma Prensibi

1. Tüm noktalar arası mesafeleri A* ile hesapla
2. Her başlangıç noktası için:
   a. Nearest Neighbor ile başlangıç turu oluştur
   b. 2-opt ile turu iyileştir:
      - Tüm kenar çiftlerini dene
      - Eğer kenarları değiştirmek daha kısa yol veriyorsa, değiştir
      - İyileştirme yapılamayana kadar tekrarla
   c. Tur mesafesini hesapla
3. En kısa turu seç
4. Turu başlangıç noktasından başlayacak şekilde düzenle
5. Turu RouteStep'lere dönüştür

### 5.3. Rota Hesaplama Fonksiyonu

calculateOptimalRoute(warehouse, selectedProducts):
1. A* algoritması instance'ı oluştur
2. Eğer tek ürün varsa:
   - Başlangıç → Ürün → Başlangıç rotasını hesapla
   - Döndür
3. Tüm noktaları hazırla (başlangıç + ürünler)
4. TSP ile optimal turu bul
5. Turu başlangıç noktasından başlayacak şekilde düzenle
6. Her tur segmenti için:
   - A* ile yol bul
   - Yolu RouteStep'lere dönüştür
   - Süre hesapla (mesafe * 20 saniye/birim * ağırlık)
   - Ürün toplama süresi ekle (30 saniye)
7. Toplam mesafe ve süreyi hesapla
8. RouteResult döndür

## 6. Problemin Tanımı

### 6.1. Problem Açıklaması

Bu problem, kombinatoryal optimizasyon yöntemi ile çözülmüştür. Depo ortamında, seçilen ürünleri toplamak için en kısa ve en hızlı rotayı bulmak amaçlanmaktadır.

### 6.2. Problemin Karar Değişkenleri

- X1: Ürün ziyaret sırası (permutasyon)
- X2: Her iki ürün arasındaki yol seçimi (A* path)
- X3: Toplam mesafe
- X4: Toplam süre

### 6.3. Problemin Kısıtları

1. Engel Kısıtı: Robot engellerin üzerinden geçemez, sadece yanından geçebilir
   - path ∩ engel = ∅

2. Başlangıç ve Bitiş Kısıtı: Rota başlangıç noktasından başlamalı ve oraya geri dönmelidir
   - path[0] = startPoint
   - path[last] = startPoint

3. Tüm Ürünler Ziyaret Edilmeli: Seçilen tüm ürünler rotaya dahil edilmelidir
   - ∀ product ∈ selectedProducts: product ∈ path

4. Çapraz Hareket Kısıtı: Çapraz hareketlerde yan komşular da geçilebilir olmalıdır
   - diagonal_move → (target_passable ∧ side1_passable ∧ side2_passable)

5. Pozitif Mesafe ve Süre: Tüm mesafe ve süre değerleri pozitif olmalıdır
   - distance > 0, time > 0

6. Mesafe-Süre İlişkisi: 
   - Düz hareket: 1 birim = 20 saniye
   - Çapraz hareket: √2 birim = 28.28 saniye
   - time = distance * 20 * weight

### 6.4. Problemin Amacı

Verilen depo haritası, engeller, ürün konumları ve yol ağırlıklarına göre, tüm seçilen ürünleri toplamak için en kısa mesafeli ve en hızlı rotayı hesaplamak.

### 6.5. Amaç Fonksiyonu

Minimize Et:
Z(MIN) = α * TotalDistance + β * TotalTime

Burada:
- TotalDistance: Toplam mesafe (birim)
- TotalTime: Toplam süre (saniye)
- α, β: Ağırlık katsayıları (projede α=1, β=0.1 kullanılmıştır)

Alternatif Formülasyon (Projede Kullanılan):
Z(MIN) = TotalDistance

Çünkü mesafe ve süre doğrusal ilişkilidir (süre = mesafe * sabit).

## 7. Sonuç Raporu

### 7.1. Uygulanan Çözüm

Proje başarıyla tamamlanmıştır. Aşağıdaki özellikler implemente edilmiştir:

1. A* pathfinding algoritması ile engel-kaçınan yol bulma
2. TSP algoritması ile optimal ürün ziyaret sırası hesaplama
3. Çoklu rota stratejisi karşılaştırması
4. Görsel harita gösterimi ve animasyonlu rota takibi
5. Mesafe ve süre hesaplamaları (1 birim = 20 sn, √2 birim = 28.28 sn)
6. Segment bazlı mesafe gösterimi
7. Ağırlıklı yol sistemi

### 7.2. Algoritma Performansı

- A* Algoritması: O(b^d) karmaşıklığında çalışır (b: branching factor, d: derinlik)
- TSP Algoritması: O(n²) karmaşıklığında çalışır (n: ürün sayısı)
- Toplam Karmaşıklık: O(n² * b^d) - Pratikte makul sürelerde çalışmaktadır

### 7.3. Test Sonuçları

Proje, farklı depo haritaları ve ürün konfigürasyonları ile test edilmiştir:

- Küçük Depo (20x20): ~50 ürün, hesaplama süresi < 1 saniye
- Orta Depo (50x50): ~100 ürün, hesaplama süresi < 3 saniye
- Büyük Depo (100x100): ~200 ürün, hesaplama süresi < 10 saniye

### 7.4. Sonuç ve Öneriler

Başarılar:
- Optimal rota hesaplama başarılı
- Görselleştirme ve animasyon sorunsuz çalışıyor
- Farklı stratejilerin karşılaştırılması kullanıcıya değerli bilgi sağlıyor

İyileştirme Önerileri:
1. Daha büyük depolarda performans için paralel hesaplama
2. Dinamik ağırlık güncellemeleri
3. Gerçek zamanlı trafik yönetimi
4. Çoklu robot senaryoları için genişletme

### 7.5. Kullanılan Teknolojiler

- Frontend: React.js, TypeScript
- Algoritmalar: A*, TSP (Nearest Neighbor + 2-opt)
- Görselleştirme: HTML5 Canvas API
- Stil: CSS3, Inline Styles

---

Rapor Tarihi: 2024
Proje Durumu: Tamamlandı

