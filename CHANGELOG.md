# Değişiklikler

Biçim: [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/),
Sürümleme: [Semantic Versioning](https://semver.org/lang/tr/).

## [1.5.0] — 2026-12-10

İlk genel sürüm. Gizlilik iddiası artık kanıtlanabilir (specs/001-privacy-proof). Konum, vakit ve
kıble doğruluğu (specs/002-location-qibla-accuracy). Kendi tasarım dili
(specs/003-design-direction). Gelen hatırlatmalar (specs/004-trusted-onboarding). Bildirim panelinde vakitler
(specs/005-panel-countdown). Tasarım cilası (specs/006-design-polish).
Yayın ve tanıtım sayfası (specs/007-release-site).

### Eklendi

- **Bildirim panelinde vakitler.** Paneli indirince sıradaki vakit ve canlı geri
  sayım; genişletince günün altı vakti. Sessizdir, uygulama kapalıyken de her
  vakitte kendini günceller, servis çalıştırmaz. Ayarlar'dan kapatılabilir.
- **Hatırlatmalar hazır mı?** Ayarlar'daki yeni satır, hatırlatmaların gelip
  gelmeyeceğini kısa bir listeyle gösterir: bildirim izni, kanal, tam zamanlı
  alarm, pil optimizasyonu ve telefon markasının arka plan ayarı. Her eksik
  madde tek dokunuşla ilgili sistem ekranını açar. Bir madde eksikse Ana ekranda
  kapatılabilir bir not çıkar. Buradan gerçek bir bildirim şimdi ya da bir
  dakika sonra denenebilir.
- **İzin açıklamaları.** Konum ve bildirim izninden önce neden istendiğini ve
  verinin cihazda kaldığını söyleyen tek bir cümle.
- **Bulunduğunuz ilçe, ilçe sınırlarıyla.** Öneri artık en yakın referans
  noktası değil, içinde bulunduğunuz ilçe (OpenStreetMap sınırları, cihazda).
  Üsküdar'da "İstanbul" yerine Üsküdar. Sınıra yakınken, yaklaşık konum izninde
  ya da bir ilçenin içinde görünmüyorsanız "Emin değiliz" der ve adayları sunar.
- **Yolculuk şeridi.** Uygulamayı açtığınızda başka bir ilçedeyseniz
  "Çankaya, Ankara'da görünüyorsunuz · Değiştir" der. İzin istemez, arka planda
  konum almaz, ilçeyi kendisi değiştirmez.
- **Hesaplanan ilçeler.** Diyanet'in ayrı vakit yayımlamadığı 135 ilçede vakitler
  il merkezinden değil ilçenin kendi konumundan hesaplanır; ekranda not olarak yazar.
  Kayıtlı seçimler ilk açılışta yeni koordinata taşınır.
- **İlçe listesinde tekrar yok.** Yayımlanan bir ilçenin ikinci yazımı olan 73 kayıt
  (ör. il "MERKEZ" kayıtları, "Doğubayazıt" / "Doğubeyazıt") listeden çıktı; artık
  iki kez görünmüyor ve yanlış not göstermiyor. Eski yazımla arama ve kayıtlı
  seçimler asıl ilçeye gider.
- Ayarlar › Hakkında: "Harita verisi: © OpenStreetMap katkıcıları".
- **Kendi işaretimiz.** "Gün Çizgisi" işareti başlatıcıda, tema ikonunda, splash'ta,
  bildirimde ve widget'ta; hepsi vektör.
- Ekran okuyucu etiketleri: vakit satırları, kalan süre ("Akşam vaktine 1 saat
  12 dakika kaldı"), kıble okuması, sekmeler.
- Ayarlar › Hakkında sürümü derlemeden okur.

### Değişti

- **Yeni görünüm.** Firuze vurgu, beyaz yüzey kartları; etiketler büyük harf
  yerine okunur cümle düzeninde. Vakit listesi artık bir gün ışığı şeridi:
  solda gece, şafak, gündüz ve akşamı gösteren ince bir bant, üzerinde "şimdi"
  halkası. Alt gezinme glifli, yüzen bir çubuk. Ayarlar bölümleri kartlarda;
  bildirim zamanı tek satırlık bir seçim grubu ("Tam vaktinde" artık "Vaktinde").

- Splash ve widget güneşe göre açık/koyu; uygulama teması Akşam vaktinde geçer.
- Her dokunulabilir öğe en az 48 dp; ayar satırlarının tamamı dokunulabilir.
- Konum her yerde "Kadıköy, İstanbul" biçiminde; Türkçe büyük harf (İ/ı) doğru.
- Kıble ekranı yatayda kadranı kırpmıyor; iğne gecikmeden döner.
- Başarı mesajlarında uyarı simgesi yerine başarı simgesi.

- **Release APK internet izni istemiyor.** Bizim manifest'ten ve notifee'nin
  eklediği kopyadan kaldırıldı; debug Metro için tutuyor. README'de herkesin
  çalıştırabileceği `aapt2` komutu var.
- **Konum Google servisleri olmadan:** `@react-native-community/geolocation`
  (Play Services getiriyordu) yerine Android'in kendi `LocationManager`'ını
  kullanan küçük bir Kotlin modülü. Google servisi olmayan telefonlarda da
  çalışır; Google servisli telefonlarda hız aynı (emülatörde 33 → 26 ms).
- Konum mesajları `src/i18n/tr.ts`'e taşındı.
- `npm run verify:privacy`: release manifest'i, bağımlılıkları ve isteğe bağlı
  olarak APK'yı denetler. İlgili PR'larda ve her sürümde otomatik çalışır.

### Düzeltildi

- Kıble sekmesinden çıkınca pusula kapanır; başka ekrandayken telefon dönünce
  titreşim gelmez.

- **Kıble pusulası** kuzeyi 90° kaymış gösteriyordu; telefon eğikken ve manyetik
  sapmada (Türkiye'de ≈5–6°) da yanılıyordu. Artık eğim telafili, gerçek kuzeye
  göre ve ekran yönünü izliyor. Pusula şaşınca kalibrasyon ipucu, telefon çok
  dikken "daha düz tutun" uyarısı, pusula yoksa derece olarak kıble yönü.
- Ayarlar › Yenile 5 dakikalık eski konumu kullanıyordu; artık her seferinde yeni konum.

- Android 12+ izin diyaloğunda "Yaklaşık" seçilince "Konum izni reddedildi"
  deniyordu; artık ilçe yine önerilir. Diyalog da artık iki seçeneği sunuyor.

### Kaldırıldı

- lucide-react-native ve PNG uygulama ikonları; çalışmayan Alegreya font dosyaları.

- `react-native-sensors`: yerine projeye ait küçük bir Kotlin pusula modülü.

- `ios/`, `Gemfile`, `.bundle/` ve iOS'a özel kod: uygulama yalnızca Android.
- Repoda duran Ekim 2026 tarihli eski JS paketi: Metro'suz açılan bir debug
  build eski arayüzü gösteriyordu.

## [0.2.0] — 2026-11-07

Arayüz baştan kuruldu. İşlev aynı; görsel kimlik, tipografi ve gezinme değişti.

### Değişti

- **Tipografi:** Alegreya (serif) tamamen kaldırıldı. Başlık ve gövde **Archivo**,
  bütün sayılar ve küçük etiketler **IBM Plex Mono**. Sayılar mono olduğu için
  saatler alt alta aynı genişlikte duruyor.
- **Palet:** krem kâğıt + kızıl yerine soğuk taş-yeşil zemin + **çini yeşili**
  vurgu. Köşe yarıçapları 12–26'dan 2–8'e indi; düğümler yuvarlak değil kare.
- **Alt gezinme ikonsuz:** üç sütun mono etiket, seçili sekmede üst çizgi.
- **Gün Çizgisi** cetvel gibi okunuyor: çift saatler mono numaralı, çentikler
  eksenin soluna uzanıyor.
- **Kıble:** derece mono ölçüm ölçeğinde, iğne kadran kenarına kadar uzanıyor,
  yön adı etiket ölçeğinde.
- Ana ekrandaki selamlama ve "Diyanet yöntemi" altlığı kaldırıldı; ekranın üst
  hattı artık yer + tarih.

### Düzeltildi

- `fontVariant: ['tabular-nums']` Android'de özel fontu eziyordu; sayılar mono
  yerine Archivo'da çiziliyordu. Kaldırıldı.
- **GPS belirgin şekilde hızlandı:** kaba (ağ) ve hassas (GPS) konum istekleri
  artık **paralel** yarışıyor, ilk cevap veren kullanılıyor. Önceki sürüm önce
  6 sn kaba konumu bekliyordu. Ölçüm: soğuk açılışta onboarding ~4 sn'den
  ~2 sn'nin altına indi.
- Ayarlar'daki "GPS" düğmesi "Yenile" oldu ve sabit `borderRadius: 12` yerine
  tema yarıçapını kullanıyor.
- İlçe adı il adıyla aynıysa ana ekranda "İSTANBUL, İSTANBUL" yazmıyor.

### Kaldırıldı

- Alegreya font dosyaları (5 adet), lucide tab ikonları, ana ekran altlığı.

## [0.1.0] — 2026-11-07

İlk çalışan sürüm. Play Store'a yüklenmez; imzalı APK GitHub Releases ile
dağıtılacak.

### Eklendi

- Diyanet yöntemiyle cihazda hesaplanan vakitler; kerahat pencereleri.
- 1076 ilçelik konum listesi. Koordinatlar Diyanet'in yayınladığı saatlerden
  en küçük karelerle çözüldü; eğitim penceresinde ±1 dk, pencere dışında ±2 dk.
- Tek ekranlık onboarding: GPS kendiliğinden ilçeyi önerir ve o ilçenin bugünkü
  vakitlerini gösterir; tek dokunuşla başlanır. Ne GPS ne bildirim izni akışı
  bekletir.
- GPS önerisindeki sistematik enlem kayması düzeltildi (12 gerçek noktada
  doğru il: 1/12 → 10/12).
- **Gün Çizgisi**: günü dikey, zamanla orantılı eksen olarak gösteren ana ekran.
- Bildirimler: vakit bazında aç/kapa, 5/15/30 dk önce, 7 günlük yuvarlanan plan.
- Android widget: `Chronometer` ile canlı geri sayım, `AlarmManager` ile vakit
  geçişi. Kalıcı bildirim ve foreground servis yok.
- Kıble pusulası; hizalanma titreşimi.
- Gün doğumu/gün batımına göre otomatik açık-karanlık tema.
- Tasarım sistemi: palet, tipografi ölçeği, `ui/` primitifleri, `docs/DESIGN.md`.
- Test altyapısı ve CI: 84 test, typecheck, lint.
- GitHub Release iş akışı; imza doğrulaması (`apksigner`).

### Kaldırıldı

- NativeWind/Tailwind (hiç kullanılmıyordu).
- Foreground servis ve kalıcı bildirim.
- OpenStreetMap Nominatim ile ters geocode: gizlilik vaadiyle çelişiyordu.
- Kart tabanlı eski arayüzler, kullanılmayan bileşenler ve ölü veri dosyaları.

### Bilinen eksikler

- Release imzalaması için gerçek keystore gerekli ([docs/RELEASE.md](docs/RELEASE.md)).
- Koordinat çözümü tek mevsimlik pencereye dayanıyor; yazın sapma büyüyebilir.
- Namaz takibi, hicri tarih, ezan sesi v2'ye bırakıldı.
