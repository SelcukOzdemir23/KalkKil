# Kararlar

Bu dosya, geri dönülmesi pahalı olan kararları ve dayandıkları ölçümleri tutar.
Yeni bir karar eklerken tarih, bağlam ve sonucu yazın.

---

## 1. Vakitler cihazda hesaplanır, ilçe koordinatına çapalanır

**Karar.** Vakitler `adhan` kütüphanesiyle cihazda hesaplanır. Konum modeli GPS
değil **ilçedir**: kullanıcı 973 ilçeden birini seçer (GPS yalnızca öneri sunar),
vakitler o ilçenin Diyanet referans koordinatından hesaplanır.

**Ölçüm (03.11.2026, Diyanet'in yayınladığı saatlerle):**

| Koordinat | Sapma |
|---|---|
| İlçenin kendi referans noktası | 0 – 1 dk |
| İl merkezi koordinatı | ±2 dk |
| Yanlış şehir (ör. İstanbul ↔ Kars) | ~59 dk |

Sonuç: yöntem (açılar + temkin payları) zaten doğru, hata **koordinatta**. Bu
yüzden Diyanet'in 365 günlük tablosunu gömmek (≈4 MB) gerekmiyor; ~70 KB'lık
ilçe koordinatı yeterli.

**Kazançlar.** Çevrimdışı çalışır. Dış servise koordinat gitmez (reverse geocode
olarak Nominatim kullanımı kaldırılacak). Yıllık tablo güncellemesi gerekmez.
Diyanet verisi yeniden dağıtılmış olmaz.

**Doğrulama.** `__tests__/domain/diyanet.test.ts` — her fixture için tüm
vakitler ±1 dk içinde olmalı. Hesap parametrelerine dokunan her değişiklik bu
testi geçmek zorunda.

**Koordinatlar nereden geldi.** Açık kaynaklarda ilçe koordinatı yok
(`turkiyeapi.dev` yalnızca il merkezini veriyor). Bu yüzden her ilçenin
koordinatı Diyanet'in o ilçe için yayınladığı saatlerden en küçük kareler ile
geri çözüldü: öğle vakti boylamı neredeyse tek başına belirliyor (4 dk/derece),
enlem ise 30 günlük pencerede farklı vakitlerden kestiriliyor.

- 868 ilçe çözüldü. Eğitim penceresinde 867'si ±1 dk, en kötüsü 2 dk.
- Aşırı-uyum kontrolü (ilk yarı ile eğit, ikinci yarıda test): medyan 1 dk,
  en kötü 2 dk.
- Kalan 208 ilçe (ör. İstanbul'da Kadıköy) Diyanet tarafından yayınlanmıyor;
  il merkezi koordinatına bağlandılar ve `approximate` ile işaretlendiler.
  Uydurma koordinat üretmektense dürüst olan bu.

Bilinen sınır: çözüm tek mevsimlik pencereye dayanıyor. Yazın sapma büyüyebilir;
yeni bir pencere toplandığında `tools/build-districts.mjs` tekrar çalıştırılıp
testler güncellenmeli.

---

## 2. Widget canlı sayacı `Chronometer` ile, kalıcı bildirim olmadan

**Bağlam.** Mevcut widget'ın canlı geri sayımı `PrayerForegroundService`'e bağlı:
servis her saniye dönüp hem bildirimi hem widget'ı güncelliyor. Kalıcı bildirimi
kaldırınca widget da ölüyor. Ayrıca widget verisi JS'ten geliyor; uygulama iki gün
açılmazsa widget boşalıyor.

**Karar.** Widget sayacı `RemoteViews` içinde `Chronometer`
(`setCountDown` + `setBase`) kullanır; sayaç Android tarafında akar, servis
çalışmaz. Vakit geçişinde `AlarmManager` ile widget bir sonraki vakte çevrilir.
Kalıcı bildirim ve foreground service kaldırılır.

**Sonuç.** Pil tüketimi düşer, kalıcı bildirim gitmiş olur, widget uygulama hiç
açılmasa da doğru kalır.

**Uygulandı.** `PrayerForegroundService` silindi; `FOREGROUND_SERVICE*` izinleri
kaldırıldı. Widget 7 günlük planı JS'ten tek seferde alır (`syncSchedule`),
sayacı `Chronometer` çizer, vakit geçişinde `AlarmManager` alarmı widget'ı çevirir.
`BootReceiver` reboot sonrası Chronometer base'ini yeniden hesaplar.

---

## 3. Tek stil yolu: `src/theme/tokens.ts` + `StyleSheet`

**Bağlam.** Projede NativeWind/Tailwind kuruluydu (Babel preset, Metro sarmalayıcı,
`global.css`, tailwind config, `react-native-css-interop` yaması) ama hiçbir ekran
`className` kullanmıyordu; stiller inline objelerle yazılıyordu. İki sistem yarım
yarım duruyordu.

**Karar.** NativeWind tamamen kaldırıldı. Tasarım değerleri tek yerde
(`tokens.ts`), bileşen stilleri `StyleSheet` ile.

---

## 4. Test ve CI zorunlu

`npm run typecheck`, `npm run lint -- --quiet`, `npm test` ve Android derlemesi
CI'da çalışır (`.github/workflows/ci.yml`). Vakit hesabı, kerahat, bildirim
planlama gibi "sessizce yanlış olabilecek" mantık domain katmanında ve
testlidir. UI testleri tasarım yenilendiğinde eklenecek.

---

## 6. Tasarım sistemi: tek tema, güneşe göre açık/karanlık

> **Not:** Bu bölüm 0.1.0'ın "almanak" yönünü anlatıyor. Tipografi, palet ve
> köşe kuralları **9. bölümle geçersiz kılındı**; burada kalıcı olan tek şey
> güneşe göre otomatik tema ve tek tema kuralı.

**Karar.** Arayüz "almanak" diline geçti: kâğıt zemin, mürekkep metin, tek
kızıl vurgu (elyazması geleneğindeki rubrik). Palet `src/theme/palette.ts`,
ölçekler `src/theme/tokens.ts`. Ekranlar ham renk/ölçü yazmaz; `src/ui/`
primitifleri (`Text`, `Surface`, `Divider`) ve `useTheme()` kullanır.

**Tema seçimi otomatik.** Gün doğumu–gün batımı arası açık, dışı karanlık
(`src/theme/sun.ts`, test edilmiş). Kullanıcı seçimi yok: v1'de tek kural.

**İmza bileşen.** `features/prayer-times/DayTimeline.tsx` — günü **dikey ve
zamanla orantılı** eksen olarak gösterir.

İlk deneme yatay bir şeritti; altı vakit etiketi sığmadığı için etiketler iki
satıra kaçırılıyordu. Bu bir tasarım değil, çakışma yamasıydı. Dikey eksende
sıkışma yok ve aralıklar gerçek zamana orantılı olduğu için günün yapısı
(imsak–güneş kısa, güneş–öğle uzun) doğrudan okunuyor. Uzun boşluklar "boşluk"
gibi görünmesin diye saate çentikleri eklendi. Kerahat aralıkları ince şerit;
düğümleri yutan geniş bant denemesi bırakıldı.

**Tipografi.** Başlıklar Alegreya, gövde ve zaman değerleri sistem sansı.
Zamanlar `tabular-nums`: geri sayım akarken metin zıplamaz.

**Bilinen geçiş borcu.** `QiblaScreen` ve `SettingsScreen` yeni temaya ve
palete bağlandı ve yeniden tasarlandı; eski `AppText` yardımcısı ve `Surface`
kartı bu geçişte silindi. `ui/` kümesi artık `Text`, `Divider`, `Chip`,
`Button`, `EmptyState`.

---

## 7. Arayüz metinleri ve palet disiplini

**Palet.** Açık tema "sıcak krem + pas kızılı" ailesine kayma riski taşıyor;
bu, mobil uygulamalarda en sık görülen yapay zekâ varsayılanı. Kızıl, elyazması
almanaklarındaki rubrik geleneğinden geliyor ve gerekçelendirilebilir, ama
zemin bilinçli olarak **nötr-taş** tarafında (#F3F1EB) tutuldu. Paleti
değiştirirken bu dengeyi koru.

**Metin kuralları.** Türkçe cümle düzeni kullanılır ("İyi günler", "Namazdayım
modu"); her kelimeyi büyütmek yok. Ekranlarda ham koordinat, sürüm numarası
gibi geliştirici bilgisi gösterilmez. Emoji yerine `lucide-react-native` ikonu
kullanılır; simge ailesi tek.

**Boş ve hata durumları.** Boş ekran bırakılmaz: `ui/EmptyState` ne olduğunu ve
ne yapılacağını söyler.

---

## 8. İlk açılış: tek ekran, kanıt olarak vakitler

**Sorun.** Üç adımlı akış (karşılama → ilçe → bildirim) hem yavaş hem boştu:
her adım "Devam" istiyordu, ilk ekran bilgi taşımıyordu ve GPS beklerken
ekran kilitleniyordu.

**Karar.** Onboarding tek ekran. GPS kendiliğinden denenir; kullanıcı beklemez
("İlçeyi kendim seçeceğim" her an açık, geç dönen GPS sonucu kullanıcının
seçimini ezmez). Bildirim izni `await` edilmez: istek başlatılır, geçiş hemen
yapılır. Seçim yapılır yapılmaz o ilçenin bugünkü altı vakti listelenir —
kurulumun ortasında ürünün çıktısı görünür.

**GPS önerisindeki sistematik kayma.** Çözülen koordinatlar Diyanet'in referans
noktası; coğrafi merkezlerin ~0.24° güneyine düşüyorlar. En yakın ilçe
araması bu kaymayı düzeltmezse İstanbul'un tamamı SULTANGAZİ'ye, Çankaya
KAHRAMANKAZAN'a düşüyordu. Ölçülen GPS noktası aynı kayma kadar güneye
çekilerek karşılaştırılıyor (`REFERENCE_LAT_BIAS`): 12 gerçek noktada doğru il
sayısı 1/12'den 10/12'ye çıktı; kalan ikisi aynı ilde komşu ilçe.

**İlçe adı yerine il merkezi.** Diyanet'in yayınlamadığı ilçeler (Kadıköy
dahil) il merkezi koordinatına bağlı. Aynı koordinatı paylaşan kayıtlarda
beraberliği il merkezine vermek, rastgele bir ilçe adı göstermekten dürüst:
kullanıcı "İSTANBUL" görür ve gerekirse "Değiştir" ile kendi ilçesini seçer.

---

## 9. Arayüzün ikinci kez baştan kurulması: ölçü aleti

**Karar.** Kimlik "elyazması almanak"tan **"ölçü aleti"**ne geçti. Üç şey
değişti: tipografi (serif → Archivo + IBM Plex Mono), palet (krem/kızıl →
soğuk taş-yeşil/çini) ve gezinme (ikonlu sekmeler → üç sütun metin).

**Neden.** Bir önceki yön dürüsttü ama tanıdıktı: krem zemin, yüksek kontrastlı
serif başlık, toprak/kiremit vurgu — mobil tasarımda en sık üretilen kombinasyon.
Uygulamanın konusu zaman ve ölçüm; bunu taşıyan biçim serif değil, sayı
disiplinidir. Bu yüzden bütün saatler mono (IBM Plex Mono): alt alta gelen
vakitler aynı genişlikte duruyor, geri sayım akarken metin zıplamıyor.

**Tuzak: `fontVariant`.** İlk denemede sayılar mono yerine Archivo'da çizildi.
Sebep `fontVariant: ['tabular-nums']`: Android'de bu özellik metni varsayılan
sistem fontuna düşürüyor. Mono font zaten sabit genişlikte olduğu için özellik
tamamen kaldırıldı.

**GPS hızı.** Onboarding'de konum "yavaş" hissi veriyordu. Sebep sıralı
deneme: önce kaba konum (6 sn timeout), olmazsa uydu (15 sn). Ağ tabanlı konum
kapalıysa ilk adım boşuna bekliyordu. Artık iki istek **paralel** başlıyor ve
ilk cevap veren kullanılıyor (`firstFulfilled`). İlçe eşleştirmesi için sokak
hassasiyeti gerekmediğinden kaba cevap yeterli.

---

## 5. Dağıtım: APK, mağazasız

Uygulama Play Store'a yüklenmeyecek; imzalı APK GitHub Releases üzerinden
yayınlanacak. Sonuçları:

- Android `USE_EXACT_ALARM` izni kullanılabiliyor (tam zamanlı bildirim).
- Play'in `targetSdk` dayatması yok; yine de `targetSdk 34` güncellenmeli.
- Release derlemesi hâlâ debug anahtarıyla imzalanıyor; gerçek keystore ve
  imzalama adımı **yayın öncesi zorunlu**.

---

## 10. İnternet izni yok, Google servisleri yok (2026-12-09)

**Bağlam.** README "konum cihazdan çıkmaz" diyordu ama release manifest'i
`INTERNET` istiyordu ve `@react-native-community/geolocation` koşulsuz olarak
`play-services-location` getiriyordu. İddia güvene dayanıyordu.

**Ölçüm (release derlemesi, manifest-merger raporu).**

| Bulgu | Kaynak |
|---|---|
| `INTERNET` | bizim manifest **ve** `app.notifee:core` |
| `ACCESS_NETWORK_STATE`, `WAKE_LOCK`, `FOREGROUND_SERVICE` | `androidx.work` (notifee) |
| `play-services-{location,base,basement,tasks}` | yalnızca geolocation paketi |

**Karar.**

- `INTERNET` yalnızca debug manifest'inde. `src/release/AndroidManifest.xml`
  `tools:node="remove"` ile kütüphanelerden gelen kopyayı da siler.
- Konum: projeye ait `com.kalkkil.location.PlatformLocationModule`, yalnızca
  `LocationManager`. Android 12+ yaklaşık izinle de GPS denenir; sistem sonucu
  kabalaştırır.
- `ACCESS_NETWORK_STATE` kalır: WorkManager onsuz çökebilir, veri gönderemez.
- `FOREGROUND_SERVICE` notifee'den geliyor, uygulama servis çalıştırmıyor;
  bildirim paneli özelliğinde (005) yeniden ele alınacak.
- Denetim tek betikte: `tools/verify-privacy.sh` (yerel, PR, release).

**Doğrulama.** Kontroller bilerek bozulunca (INTERNET geri, play-services
eklendi) ikisi de nedeni adıyla başarısız oldu. Emülatör sonuçları:
`specs/001-privacy-proof/checklists/device-validation.md`.

## 11. İlçe sınırları ve hesaplanan ilçeler (2026-12-09)

**Bağlam.** İlçe önerisi en yakın Diyanet referans noktasını seçiyordu. Diyanet'in
ayrı yayımlamadığı 208 ilçe (İstanbul'da 20'si: Kadıköy, Üsküdar, Fatih…) il
merkezinin koordinatını paylaştığı için hiç önerilemiyordu: Üsküdar'da öneri
"İstanbul · İl merkezi" idi. Bu ilçelerin vakti de il merkezinden hesaplanıyordu.

**Karar.**

- "Hangi ilçenin içindeyim" sorusu OpenStreetMap ilçe sınırlarıyla, cihazda
  cevaplanır (`src/domain/district-locate.ts`). Veri `tools/build-boundaries.mjs`
  ile üretilir, ODbL ile lisanslıdır (`src/data/BOUNDARIES-LICENSE.md`).
- Sahibin kararıyla (spec 002, Q1: B) hesaplanan ilçelerin vakti ilçenin kendi
  konumundan hesaplanır; anayasa II v1.1.0 buna göre değişti. Diyanet'in
  yayımladığı 868 ilçenin koordinatına dokunulmaz, ±1 dk testi aynen geçer.
- Koordinat: ilçenin OSM merkezi, Diyanet'in il çerçevesine taşınarak
  `ref(ilçe) = ref(il) + (merkez(ilçe) − merkez(il))`. Böylece Diyanet'in
  referans noktalarındaki kayma (≈0.24° güney) korunur, fark yalnızca gerçek
  coğrafyadan gelir.
- OSM adları Diyanet yazımına `matchKey` (katlama, "(A)" gibi ekleri ve boşlukları
  atma) ve elle doğrulanmış küçük bir takma ad tablosuyla eşlenir; tahmin yok.

**Bulgu: kopya kayıtlar (2026-12-10).** 208 "hesaplanan" kaydın 73'ü aslında
Diyanet'in yayımladığı bir ilçenin ikinci yazımı: büyükşehir olmayan 51 ilin
"MERKEZ" kaydı (il adıyla yayımlanan kaydın kopyası), "YENİPAZAR" / "YENİPAZAR (A)",
"BÜYÜKORHAN" / "BÜYÜK ORHAN", "DOĞUBAYAZIT" / "DOĞUBEYAZIT" gibi. Bunlar artık
yayımlanan kaydın çözülmüş koordinatını alır, yani Diyanet ile aynı dakikayı
gösterir; sınır yayımlanan kayda verilir. Gerçekten hesaplanan ilçe 135.
Liste: raporun "Aynı ilçenin kopyaları" bölümü.

**Kopyalar listeden çıktı (2026-12-10).** Kopyalar ilçe listesinde ikinci kez
görünüyor ve yanlış "Diyanet yayımlamıyor" notunu gösteriyordu.
`tools/build-boundaries.mjs` artık onları `districts.ts`'den çıkarır ve
`DISTRICT_ALIASES` (kopya → asıl) tablosunu yazar; liste 1003 ilçe. Kopyanın
adıyla kayıtlı eski bir seçim açılışta asıl kayda taşınır
(`reconcileStoredDistrict`), kopyanın adıyla yapılan arama ("marmaraereğlisi")
asıl kaydı bulur (`src/domain/district-search.ts`). Üreteç yeniden çalıştırmada
aynı çıktıyı verir.

**Ölçüm.** Yöntem, yayımlanan ilçelerin koordinatını kendi ilinden tahmin edip
çözülmüş koordinatla karşılaştırarak sınandı: sonuç ve dağılım
[docs/data/boundaries-report.md](data/boundaries-report.md).
Release APK: 49 797 541 → 50 522 473 bayt (+0,69 MB; JS bundle 2,79 → 3,77 MB),
sınır 2 MB. Öneri süresi (emülatör, soğuk açılış, 10 ölçüm): medyan 116,5 ms, bunun
~25 ms'i ilçe bulma (`specs/002-location-qibla-accuracy/checklists/device-validation.md` satır 10).

## 12. İşaret, splash ve tema (2026-12-10)

**Bağlam.** Uygulama ikonu PNG'lerden ve hazır bir ikon kütüphanesinden
(lucide) oluşuyordu. Splash ve widget sistemin gece modunu izliyordu, uygulama
ise güneşe göre tema değiştiriyordu; ikisi ayrıştığında yanlış renkte bir kare
görünüyordu (spec 003).

**Karar.**

- **Yalnızca vektör.** İşaret "Gün Çizgisi": dikey bir çizgi, altı çentik ve
  Akşam'da kare bir düğüm. Başlatıcı, tema ikonu katmanı, splash, bildirim ve
  widget aynı çizimden türetilen vector drawable'lar. Ekranlardaki ikonlar
  projenin kendi glif seti (`src/ui/Glyph.tsx`). lucide kaldırıldı (anayasa V).
- **Güneşe göre splash ve widget.** Yerel taraf temayı `ThemeClock` ile widget'ın
  7 günlük vakit planından okur: en yakın Güneş/Akşam geçişi karar verir.
  Uygulamanın JS teması da artık astronomik gün batımında değil, Akşam
  vaktinde geçiyor. İkisi aynı veriden okuduğu için ayrışmıyorlar; yeni bir
  depolama anahtarı yok.
- **Kalan durum.** API 31–32'de sistem splash'ının ilk karesi sistemin gece
  modunu izler, çünkü `setSplashScreenTheme` API 33'te geldi.
- **Ekran kuralları kaynakta denetlenir.** `__tests__/source/ui-rules.test.ts`
  şunlara izin vermez:
  - JSX'te düz metin;
  - görünen prop'larda sabit metin;
  - `src/ui/` dışında `Pressable`;
  - lucide.

  İzin listesi boş ve yalnızca küçülebilir.

## 13. Hatırlatma hazırlığı (2026-12-10)

**Bağlam.** Vakit uygulaması ancak hatırlatma gerçekten geldiğinde işe yarar.
Bildirim izni açıklamasız isteniyordu. İzin, kapatılmış kanal, tam zamanlı alarm,
pil optimizasyonu ya da üreticinin arka plan kısıtı hatırlatmayı sessizce
düşürebiliyordu; bunu gösteren hiçbir yer yoktu (spec 004).

**Karar.**

- **Tek liste, iki giriş.** "Hatırlatmalar hazır mı?" tam ekran bir görünüm.
  Ayarlar'dan açılır; bir madde hazır değilse Ana ekranda kapatılabilir bir not
  da açar (7 gün). Durumu notifee ve küçük bir Kotlin modülü (`Readiness`) okur.
  Kurallar saf ve testli (`src/domain/readiness.ts`). Sistem ayarlarından
  dönünce liste yeniden okunur.
- **Pil muafiyeti doğrudan istenir.** `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`
  tek dokunuşla sistem diyaloğunu açar. Play bu izni yalnızca belirli uygulama
  türlerine verir; KalkKıl mağaza dışı APK olarak dağıtıldığı için bu kural
  geçerli değil. Diyalog açılmazsa liste ekranına, o da yoksa uygulama
  ayrıntılarına düşülür.
- **Üretici maddesi "kontrol edin" olarak kalır.** Xiaomi, Samsung, Huawei,
  Oppo/Realme, Vivo ve OnePlus'ın arka plan ayarını okuyan bir API yok. Madde,
  kullanıcı "Yaptım" diyene kadar uyarı değil hatırlatma olarak durur ve Ana
  ekran notunu tek başına tetiklemez. Ekranlar bilinen bileşen adlarıyla en iyi
  çabayla açılır; `<queries>` eklenmez.
- **Gerçek deneme.** "Şimdi" anında bildirim gösterir; "1 dakika sonra" vakit
  hatırlatmalarıyla aynı yoldan (AlarmManager, tam zamanlı, uykuda da) kurulur.
  Vakitler yeniden kurulurken bekleyen deneme silinmez.

**Ölçüm.** API 34 emülatörü, ekran kapalı: 1 dakikalık deneme zamanında geldi.
İzin ve pil diyaloğundan dönünce liste kendiliğinden güncellendi.

## 14. Bildirim panelinde vakitler (2026-12-10)

**Bağlam.** Widget'ı herkes eklemiyor, bildirim panelini herkes açıyor. Anayasa III
foreground servisi yasaklıyor (spec 005).

**Karar.**

- **Sıradan bir bildirim, widget'ın alarmıyla.** `PanelNotifier` bildirimi
  `PrayerWidgetProvider.refreshAll` içinde kurar. Bu yol zaten her vakit
  geçişinde (tam zamanlı alarm), açılışta (`BootReceiver`) ve JS planı yazınca
  çalışıyor. Yeni alarm, yeni izin, servis yok. Kaydırılıp kapatılan bildirim
  bir sonraki geçişte geri gelir.
- **Sayaç `Chronometer`.** Widget'taki gibi; saniyede bir uyanan kod yok.
  Genişletilince sıradaki vaktin gününün altı vakti görünür.
- **Düşük önem, ikon kabul.** En düşük önem durum çubuğu ikonunu gizliyor ama
  Android 12+ bildirimi tek satıra indirip sayacı saklıyor. Sahip sayacı seçti:
  kanal `IMPORTANCE_LOW`, sessiz, titreşimsiz, rozetsiz.
- **Varsayılan açık.** Ayarlar'daki "Bildirim panelinde vakitler" kapatır; tercih
  yerel tarafta da tutulur, çünkü bildirimi JS olmadan yerel taraf kurar.

## 15. Tasarım cilası: firuze, kartlar, gün ışığı şeridi (2026-12-10)

**Bağlam.** Sahibin ölçütleri (spec 006): jenerik görünmeyecek, kendine has
olacak, okunur ve düzenli olacak, alt gezinme ve Ayarlar modernleşecek. 003'ün
yönü (ölçü aleti) korunurken küçük mono büyük harf etiketler okunmuyordu, saat
çentikli orantılı eksen kalabalık bulundu.

**Karar.**

- **Firuze.** Vurgu `#0B6E78` / `#4FC3C8`; zemin taş, yüzey beyaz / koyu
  yüzey. Kontrast testleri iki temada geçiyor (accent zemine 5.1 / 8.9).
  Yerel renkler (`colors.xml`) aynı değerler; test eşitliği denetliyor.
- **Etiket Archivo Medium 13, cümle düzeni.** `upperTr` ve `ui/Chip`
  kaldırıldı; kaynak taramasına `casing` kuralı eklendi.
- **Gün ışığı şeridi.** Eşit aralıklı altı satır + gökyüzü bandı + "şimdi"
  halkası. Bant renkleri vurgu değil, veri (`sky*`). Kerahat şeritten
  çıkarıldı; etkin kerahat altta yazıyla.
- **Yüzen alt çubuk ve kartlar.** Gölge yok; ayrım yüzey rengiyle.

**Ölçüm.** API 34 emülatörü, açık ve koyu tema: altı satır, hero kartı ve alt
çubuk tek ekrana sığıyor; kaydırınca içerik durum çubuğunun altına girmiyor.
