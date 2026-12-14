# Let's Be Friend · v0.3

Three.js tabanlı yerel masa oyunları platformu.

## Başlatma
Node.js 20+ kurulu olmalı. Windows: depoyu indir/klonla, `start.bat` çalıştır. Diğer sistemler: `npm install`, ardından `npm start`. İlk bağımlılık kurulumu internet ister; oyun harici servis gerektirmez. Ev sahibi bilgisayarda http://localhost:3000 açılır. Terminaldeki veya ana menüdeki yerel IP adresini diğer cihazlarda açıp masa kodunu gir. Aynı Wi-Fi ağı gerekli. Güvenlik duvarında yalnızca özel ağa izin ver; portu internete açma.

## İlk sürüm
- Responsive Türkçe oyun salonu; Three.js ile izometrik masa.
- Kızma Birader: 2–4 oyuncu, masa kodu, hazır durumu, sunucu otoriteli zar ve hamle doğrulama.
- Renkli Kartlar, Okey, 101 Okey katalogda geliştirme aşamasında.
- Basitleştirilmiş kurallar: 6 ile piyon çıkarma; 6 veya rakip yakalamada ek sıra; başlangıç karelerinde yakalama yok; tam sayı ile bitirme. Blok ve üç ardışık 6 kuralı yok. Oyuncu ayrılırsa oyun bekleme odasına döner.
- Hesap, bulut, harici sunucu yok. Tek cihazda 2–4 kişi sırayla oynayabilir; yerel oyun durumu tarayıcı belleğindedir, sunucuya hamle gönderilmez.

## Mimari
`public/`: salon, arayüz, Three.js; `shared/`: oyun kuralları; `server.js`: HTTP/WebSocket ve masa yönetimi; `test/`: birim testleri (`npm test`).

## v0.2
- Tek cihazda sıra ile oynama, özel oyuncu adları.
- Son zarın görünür kalması, zar göstergesi animasyonu, piyonların kare kare ilerlemesi, oynanabilir piyon halkaları, yığılmış piyonların ayrı görünmesi, bitiş sayacı.
- Hareket azaltma tercihine uyum. Zar animasyonu fizik simülasyonu değildir.

## v0.3 — Vampir Köylü
- Yerel ağda 5–12 oyuncu; herkes kendi cihazından katılır. Tek cihaz modu Kızma Birader içindir.
- 5–7 oyuncuda 1, 8–10 oyuncuda 2, 11–12 oyuncuda 3 vampir; ayrıca doktor, kahin ve köylüler.
- Rastgele gizli rol, rol onayı, gece seçimi, yüz yüze gündüz tartışması, ev sahibi tarafından açılan gizli oylama ve otomatik kazanan.
- Doktor kendisini koruyabilir. Kahin sadece kendisine gösterilen vampir/vampir değil bilgisini alır. Eşit en yüksek oyda kimse elenmez. Vampirler yaşayan diğer oyunculara sayıca eşit veya üstün olduğunda kazanır.
- Elenen roller oyun sonuna kadar gizli. Oyunculara yalnızca kendi rolü, vampir müttefikleri ve kendi özel bilgileri gönderilir. Ev sahibi bilgisayarda sunucu belleğine erişen kişi rolleri görebilir; güvenilen yerel ağ için tasarlanmıştır.
- Üç boyutlu gece/gündüz köy sahnesi, gizlenebilir rol kartı ve seçim arayüzü. Bağlantı koparsa masa beklemeye döner.

## Sonraki hedefler
Cihaz testi, fiziksel zar, yeniden bağlantı ve kayıt, kart/taş motorları, Renkli Kartlar, Okey, 101, botlar ve ortak ekran.

## v0.4 – Telefon ev sahibi (PWA)
Web derlemesi: `npm run build`. HTTPS üzerinden yayınlanan sürüm PeerJS Cloud sinyalleşmesi ile WebRTC veri kanalları kurar. Masa sahibi tarayıcısı oyun durumunu tutar; bilgisayar gerekmez. İlk bağlantı için internet gerekir. Aynı Wi-Fi önerilir; NAT ve ağ kısıtları bağlantıyı engelleyebilir. Telefonu kilitlemek veya uygulamayı kapatmak masayı kesebilir. Tek cihazda oyun önbellekle çevrimdışı kullanılabilir. Yerel Node sunucusu korunmuştur.

## v0.5 — Klasik Kızma Birader
11×11 ahşap tahta, 40 dış rota hücresi, her renge dört farklı ev noktası. Ev yolunda başka kendi piyonunun üzerinden geçilemez; dört farklı ev noktasına ulaşınca kazanılır. Başlangıç kareleri güvenli, 6 ve yakalamada ek sıra. 1–3 yerel bot; kolay rastgele, normal hedef/ileri hareket, zor ek tehdit değerlendirmesi. Botlar normal zar olasılığı kullanır, ağ gerekmez. P2P v2 bağlantı kodları önceki sürümden ayrıdır.

## v0.8 — Renkli Kartlar
Özgün 108 kartlık UNO tarzı oyun. 2–4 kişi, 1–3 yerel bot veya telefon ev sahibi / PC yerel ağ masası. Yedi kartla başlangıç; renk/sayı eşleştirme, pas, yön değişimi, +2, renk seçimi, +4 (elde mevcut renk yoksa). İsteğe bağlı varsayılan Kombo modu: çekme kartları birikir; son kartla bitişte ceza uygulanır; peş peşe özel kartlar efekt seviyesini artırır. Klasik modda cezalar anında uygulanır. +4 itiraz mekanizması yok; UNO, iki kart varken işaretlenebilir veya bir kart kalınca sonraki hamleden önce söylenebilir. Kaçırılırsa iki kart ceza. Tek el kazananı, yeni el desteği. Three.js fiziksel görünümlü kartlar, doğrudan sürükleme, masadaki oyuncu/renk/sıra bilgileri, animasyonlu dağıtım, çekme, atma, numara ve özel kart efektleri, ses ve kombo büyümesi. Botların kararları rakiplerin gizli kartlarını kullanmaz. Tüm kart tasarımları özgündür.

## v0.9 — UNO grace ve görsel kalite
İnsan oyuncu bir karta düştüğünde UNO çağrısı açılır; kart efektinin süresi + 1,8 saniye tepki süresi (250 ms bağlantı payı) boyunca sonraki hamle engellenir. UNO çağrısı animasyon sırasında da yapılabilir. Süre bitince iki kart cezası bir kez uygulanır; ev sahibi zamanlayıcısı ve sonraki hamlede yedek doğrulama vardır. Önceden UNO işaretleme kaldırılmıştır. Masadaki jeton, belirgin dokunmatik çağrı ve U tuşu desteklenir. Botlar ayrı UNO çağrısı yapar; kart kaldırma ön animasyonu ve değişken düşünme kullanılır. Keçe/ahşap dokuları, metal çerçeve, kart yüzü parlaklığı, renkli masa ışığı, kart çarpma halkaları, kombo kademeleri, UNO başarı/ceza efektleri ve kart tipine göre ses dizileri eklendi. Mobil parçacık sayısı sınırlandırılmıştır. P2P v3 istemcileri birlikte güncellenmelidir.

## v0.10 — Sıralama, çoklu kart ve tam ekran
Bitiren oyuncular sıralamaya eklenir ve turdan çıkarılır; son kalan otomatik sonuncu olur. Kombo modunda +4 renk kısıtlaması yoktur; +2/+4 birbirinin üstüne yığılabilir, biriken ceza tek seferde çekilir. Klasik moddaki +4 renk kısıtlaması ve anında ceza korunur. Aynı sayı veya aynı özel simgedeki kartlar (farklı renkler dahil) tek hamlede oynanabilir: ilk kart geçerli olmalı, son kartın rengi yürür; +2/+4 toplanır, ters yönler çiftse birbirini götürür, paslar birikir. Çoklu atma kombo modundadır. Kartlara dokunup seç, birini ortaya sürükle veya atılan desteye dokun. Oyuncu kartları %28 büyütüldü, dikey ekran masası uzatıldı, gereksiz kenar boşlukları azaltıldı. P2P v4 istemcileri birlikte güncellenmelidir.

## v0.11 — Belirgin oyuncu sırası ve premium 3D kartlar
Sıra gerçekten oynanabilir olduğunda masanın üzerinde SIRA SENDE etiketi, yeşil el halesi, geçerli kart altı vurgusu ve kalıcı durum şeridi açılır. Hamle animasyonu ve UNO süresinde yanlış aktif sıra bildirimi yapılmaz. Tur geçişinde kısa ses ve destekleyen cihazlarda titreşim. Sıranın rakipte olduğu da masada yazılır. Kart yüzleri 512×768, yuvarlatılmış üç boyutlu kart geometrisi, yumuşak kart gölgeleri, metal çerçeve ve ilave masa detayları. Yeni kurallar eklenmedi; v0.10 sıralama, çoklu kart ve kombo kuralları korunur.

## v0.12 — 101 Okey
4 oyuncu, 3 botla yerel oyun veya 4 kişilik telefon/PC yerel masa. 1/3/5/11 el seçilebilir; en düşük toplam puan kazanır. 106 taş, 21/22 dağıtım, gösterge, gerçek/sahte okey, aynı renk ardışık seri (13-1 dönmez), farklı renk aynı sayılı per, 101 puan veya 5 çiftle açılış, açık perlere taş işleme, yan taşı kullanma/iade, son taşı atarak bitiş, eldeki taşlar ve açmayanlara 202 ceza, işlek taş/okey atmaya 101 ceza. Çift ve okeyle bitiş çarpanları. Taşları sürükleyerek sırala, seçip per ekle veya öneri al, ardından aç/işle; açılmamış elde baraj kontrol edilir. Botlar yalnız kendi taşlarını ve açık bilgileri kullanır. Sabit barajlı bireysel masa; katlamalı/eşli, gösterge cezası, okey değiştirme ve farklı yerel ceza varyantları bu ilk sürümde yok. Hatalı açma önizlemesi cezalandırılmaz; motor reddeder. P2P v5 istemcileri beraber güncellenmelidir.
