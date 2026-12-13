# Let's Be Friend · v0.1

Three.js tabanlı yerel masa oyunları platformu.

## Başlatma
Node.js 20+ kurulu olmalı. Windows: depoyu indir/klonla, `start.bat` çalıştır. Diğer sistemler: `npm install`, ardından `npm start`. İlk bağımlılık kurulumu internet ister; oyun harici servis gerektirmez. Ev sahibi bilgisayarda http://localhost:3000 açılır. Terminaldeki veya ana menüdeki yerel IP adresini diğer cihazlarda açıp masa kodunu gir. Aynı Wi-Fi ağı gerekli. Güvenlik duvarında yalnızca özel ağa izin ver; portu internete açma.

## İlk sürüm
- Responsive Türkçe oyun salonu; Three.js ile izometrik masa.
- Kızma Birader: 2–4 oyuncu, masa kodu, hazır durumu, sunucu otoriteli zar ve hamle doğrulama.
- Renkli Kartlar, Okey, 101 Okey katalogda geliştirme aşamasında.
- Basitleştirilmiş kurallar: 6 ile piyon çıkarma; 6 veya rakip yakalamada ek sıra; başlangıç karelerinde yakalama yok; tam sayı ile bitirme. Blok ve üç ardışık 6 kuralı yok. Oyuncu ayrılırsa oyun bekleme odasına döner.
- Hesap, bulut, harici sunucu yok. Ayrı tarayıcı sekmeleriyle aynı bilgisayarda test mümkün; tek ekran sıra ile oynama henüz yok.

## Mimari
`public/`: salon, arayüz, Three.js; `shared/`: oyun kuralları; `server.js`: HTTP/WebSocket ve masa yönetimi; `test/`: birim testleri (`npm test`).

## Sonraki hedefler
Cihaz testi, zar/piyon animasyonu, yeniden bağlantı ve kayıt, kart/taş motorları, Renkli Kartlar, Okey, 101, botlar ve ortak ekran.
