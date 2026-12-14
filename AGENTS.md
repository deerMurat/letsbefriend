# Let's Be Friend — Zorunlu geliştirme standartları

Bu kurallar tüm oyunlar ve sonraki geliştirme oturumları için geçerlidir. Kullanıcı açıkça farklı bir karar vermedikçe korunur.

## 1. Tek ekran
- Aktif oyun, oyuncu bilgileri, sıra, oyun nesneleri ve temel hamleler aynı ekranda olmalıdır. Sayfayı kaydırmak zorunlu olmamalıdır.
- Mobil öncelikli; dikey/yatay telefon, tablet ve bilgisayar boyutlarına uyarlanır. Güvenli alanlar ve tarayıcı görünür alanı dikkate alınır.
- Ayarlar, kurallar, gizli rol veya ayrıntılar gerektiğinde aynı ekran üzerinde açılan geçici katmanlar olabilir; oyuncu masadan kopmaz.

## 2. Doğrudan etkileşim
- Ana oyun nesneleri doğrudan dokunma, sürükleme, bırakma, kaydırma veya fare ile etkileşime girer. Genel amaçlı butonlar ana hamlelerin yerine geçmez.
- Zar: doğrudan zar üzerinden parmak/fare ile kaydırarak fırlatılır; üç boyutlu döner, masaya düşer ve durur. Noktalar dışbükey değil, içbükey oyuk geometrisidir. Otomatik kamera zoom yapılmaz.
- Piyonlar doğrudan seçilir, kartlar ve taşlar sürüklenir; geçerli hedefler belirgin gösterilir.
- Görsel, sesli ve mümkünse dokunsal geri bildirim; animasyon sırasında yinelenen hamle engellenir. Klavye/erişilebilirlik alternatifleri korunabilir.
- Oyun sonucu kural motorundan gelir; animasyon sonucu değiştirmez.

## 3. İnsan hissi veren botlar
- Botlar anında art arda hamle yapmaz. Değişken düşünme süreleri, zar/hamle animasyonları ve kısa doğal duraklamalar kullanılır.
- Bir önceki animasyon bitmeden sonraki hamle başlamaz. Botlar gerçek oyuncuyla aynı kurallara ve zar olasılıklarına tabidir.
- Zorluk stratejiyi değiştirir, hileli zar veya görünmeyen rakip kart/rol bilgisi sağlamaz.

## 4. 3D görsel standart
- Three.js ile gerçek 3D masa, tahta, zar, kart, taş, piyon, ortam ve oyun nesneleri. Düz 2D oyun alanı kullanılmaz.
- Oyuncu isimleri, aktif sıra vurgusu, ilerleme ve oyun bilgileri mümkün olduğunca doğrudan 3D masa üzerinde gösterilir; ayrı HUD/panel yalnızca zorunlu olduğunda kullanılır. HTML/CSS erişilebilirlik, menüler ve yardımcı kontroller için kullanılabilir.
- Kamera açısı kullanıcı tarafından değiştirilebilir; boş masa alanında sürükleme ile döndürme/eğim, zar ve piyon etkileşimlerinden ayrılır. Kamera, ışık, malzeme, gölge ve nesne animasyonları oyuna hizmet eder. Mobil performans ve okunabilirlik korunur.

## 5. Teslim ve kontrol
- Her yeni oyun/özellik bu standartlara göre değerlendirilir. Öncelik: tek ekran, doğrudan etkileşim, 3D, doğal tempo.
- GitHub ana dalına kaydet; testleri çalıştır; GitHub Pages üzerinden iPhone test sürümünü yayınla. Vercel'e varsayılan olarak yayınlama.
- Fiziksel cihazda doğrulanmamış özellikleri doğrulanmış olarak raporlama.
