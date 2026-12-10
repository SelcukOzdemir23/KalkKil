# Tasarım kimliği

Bu dosya uygulamanın görsel kimliğini tanımlar. Yeni ekran veya bileşen
yazarken buradaki kurallara uyulur; kuralı değiştirmek gerekiyorsa önce bu
dosya güncellenir.

## Tek cümle

**Ölçü aleti:** soğuk taş zemin, beyaz yüzey kartları, mürekkep metin, tek
çini firuzesi vurgu; grotesk başlık ve etiket, mono sayı; günü gösteren bir
gün ışığı şeridi.

Neden bu: uygulamanın işi **günü ölçmek** — vakitler, geri sayım, günün
bölünmesi. Arayüz de bir alet gibi davranıyor: mono sayılar, sade yüzeyler,
süs yok. 006'da (spec 006) okunurluk için yumuşatıldı: etiketler büyük harf
mono yerine cümle düzeninde, bilgi grupları yüzey kartlarında, gezinme
glifli ve yüzen bir çubukta.

Önceki yön "elyazması almanak"tı (krem kâğıt + serif + kızıl). Bırakıldı:
**krem zemin + yüksek kontrastlı serif + toprak/kiremit vurgu**, mobil
tasarımda en sık üretilen varsayılan; uygulamayı jenerik gösteriyordu.

## İşaret

KalkKıl'ın işareti **Gün Çizgisi'nin özü**: dikey bir cetvel, solunda altı
vakit için altı çentik (uzun/kısa sırayla), cetvelin üstünde Akşam hizasında
tek bir **çini firuzesi kare düğüm**. Zemin taş. Kaynak çizim
`assets/brand/mark.svg`; ölçüler `specs/003-design-direction/contracts/mark.md`.

- Aynı işaret her yerde: launcher (uyarlanabilir, eski tip ve tek renkli
  "themed" ikon), splash, bildirim ikonu, widget.
- Renkler yalnızca paletten. Launcher açık varyantı kullanır; splash ve
  widget güneşe göre açık/koyu olur.
- Düğüm tek vurgu öğesidir. İşarette yazı yok.
- İkonlar vektör çizilir; ikon üretici servis, PNG seti, ücretli varlık yok.

**Yapma**

- Altın, hilal, cami/minare silueti, arabesk/geometrik süs.
- Gradyan, gölge, parıltı, cam efekti.
- Yuvarlatılmış "uygulama" karesi içinde harf; jenerik "AI uygulaması"
  görünümü (parlak küre, yıldız, kıvılcım).
- İşareti metinle, çerçeveyle veya ikinci bir renkle süslemek.

## Palet

| Rol | Açık | Koyu | Kullanım |
|---|---|---|---|
| `background` | `#ECEFEA` | `#0A1314` | Ekran zemini — soğuk taş |
| `surface` | `#FFFFFF` | `#132022` | Kartlar, alt gezinme çubuğu |
| `ink` | `#0F1C1D` | `#E4EAE7` | Birincil metin |
| `inkMuted` | `ink %72` | `ink %72` | İkincil metin — **min 4.5:1** |
| `inkSubtle` | `ink %56` | `ink %52` | Sadece grafik: çentik, çizgi — min 3:1 |
| `accent` | `#0B6E78` | `#4FC3C8` | Tek vurgu: sıradaki vakit, seçili öğe, "şimdi" |
| `success` | `#2F6B45` | `#7FBF98` | Sadece "kılındı" durumu |
| `skyNight` | `#2B3A55` | `#33476B` | Gün ışığı şeridi: gece |
| `skyTwilight` | `#E8A066` | `#D98A55` | Gün ışığı şeridi: şafak ve akşam |
| `skyDay` | `#F2D27A` | `#C9A94F` | Gün ışığı şeridi: gündüz |

**Kurallar**

- Tek vurgu rengi. İkinci bir vurgu eklemek yerine tipografi veya boşlukla
  hiyerarşi kur. Üç `sky*` rengi vurgu değil, veri: yalnızca gün ışığı
  şeridinde kullanılır.
- Vurgu **çini firuzesi**: İznik çinisi geleneğinden, kültürel olarak yerli ama
  turuncu/kiremit ailesinden değil. 006'da önceki çini yeşilinden (#186A5E)
  firuzeye geçildi; taş zemin ve beyaz kartla daha temiz ayrılıyor. Paleti değiştirirken krem-bej ya da
  "koyu lacivert + turuncu" tarafına kaydırma; ikisi de aşınmış.
- `inkSubtle` metin için kullanılmaz; kontrastı küçük metne yetmez.
- Ölçülen kontrast zemine karşı (açık / koyu): `ink` 15.0 / 15.4, `accent`
  5.1 / 8.9, `inkMuted` 6.4 / 8.3, `inkSubtle` 3.9 / 4.8.
- Köşe yarıçapı: kartlar `radius.card` (16), alt çubuk `radius.bar` (22),
  düğmeler ve seçili gezinme öğesi hap (`radius.full`), seçim grubu 8–12.

## Tipografi

Ölçek: `theme/tokens.ts` → `typography`.

| Varyant | Aile | Boyut | Kullanım |
|---|---|---|---|
| `display` | Archivo Bold | 44 | Nadir büyük başlık |
| `title` | Archivo SemiBold | 25 | Ekran başlığı, sıradaki vakit |
| `headline` | Archivo SemiBold | 17 | Vakit adları, liste başlıkları |
| `body` | Archivo Regular | 15 | Gövde |
| `caption` | Archivo Regular | 13 | Açıklama |
| `label` | Archivo Medium | 13 | Etiket, düğme, bölüm başlığı; cümle düzeni |
| `numeric` | IBM Plex Mono Medium | 48 | Geri sayım |
| `measure` | IBM Plex Mono Medium | 34 | Derece gibi tek ölçüm |
| `time` | IBM Plex Mono Medium | 15 | Saat değerleri |

- **İki aile, iki iş.** Archivo (grotesk) başlık, gövde ve etiket; IBM Plex
  Mono yalnızca sayılar. Serif yok.
- Sayılar mono olduğu için alt alta gelen saatler aynı genişlikte durur ve geri
  sayım akarken metin zıplamaz.
- **`fontVariant: ['tabular-nums']` kullanılmaz.** Android'de bu özellik metni
  varsayılan sistem fontuna düşürüyor; sayılar mono yerine Archivo'da çiziliyor.
  Mono font zaten sabit genişlikte, ek ayar gerekmiyor.
- `label` cümle düzeninde: "Sıradaki vakit", "Yenile". 006'ya kadar 10.5
  punto, mono ve büyük harfti; küçük ekranda okunmuyordu. Büyük harf
  `textTransform` ile **yapılmaz** (platform Türkçe kuralını bilmiyor,
  "YENILE" çıkıyor); kaynak taraması `casing` kuralıyla denetler.
- Başlıklarda `letterSpacing` negatif (-0.25 … -1.9), gövdede nötr.

## Boşluk, yarıçap, çizgi

- Boşluk ölçeği: 4 / 8 / 12 / 16 / 24 / 32 / 44. Ara değer uydurulmaz.
- Yarıçap: 2 / 3 / 4 / 6 / 8 / tam. Kural: **etkileşimli öğeler 4**, rozet ve
  gerçekten dairesel öğeler tam. Karışık kullanım yok.
- Gölge yok. Gruplar zeminden **yüzey rengiyle** (beyaz / koyu yüzey kart)
  ayrılır; kart içindeki satırlar saç teli çizgiyle (1px, `hairline`).
- Kart üstüne kart yok. Çerçeveli kutu yok; çerçeve yerine yüzey.
- Glif düğümleri kare; gün ışığı şeridindeki "şimdi" işareti halka.

## Gezinme

Alt gezinme zeminden ayrı, yüzey renginde yuvarlak bir çubuk (spec 006).
Her sekmede proje glifi ve etiket: Vakitler `reminder`, Kıble `qibla`,
Ayarlar `settings`. Seçili sekmenin glifi vurgu renginde, açık vurgu zeminli
bir hapın içinde; etiketi de vurgu renginde.

## Bileşenler

- `ui/Text` — tek metin bileşeni. Varyant + ton. Ekranlar ham renk/boyut yazmaz.
- `ui/Divider` — 1px saç teli.
- `ui/EmptyState` — boş ekran bırakılmaz; ne olduğunu ve ne yapılacağını söyler.
- `ui/Segmented` — tek seçimli düğme grubu (ör. bildirim zamanlaması).
  Zemin renginde oluk, seçili parça vurgu renginde.
- `ui/StatusScrim` — kaydırılan içerik durum çubuğunun altına girmesin.
- `features/prayer-times/DayTimeline` — imza bileşen: **gün ışığı şeridi**
  (spec 006). Altı vakit eşit aralıklı satırlarda bir yüzey kartında; solda
  6 dp'lik bir bant gökyüzünü gösterir: gece → şafak → gündüz → akşam → gece.
  Geçen kısım soluk; "şimdi" bant üzerinde vurgu renginde bir halka; sıradaki
  vakit satırı açık vurgu zeminli. Yerleşim hesabı saf ve test edili
  (`daylight.ts`).

  Önceki dikey, zamanla orantılı eksen (saat çentikleri, kare düğümler)
  sahibin değerlendirmesinde kalabalık bulundu. Kerahat aralıkları şeritte
  yok: çoğu birkaç dakika, eşit aralıklı satırda kırıntıya dönüşüyordu;
  etkin kerahat şeridin altında yazıyla gösterilir.
- İkonlar projenin kendi glifleri (`ui/Glyph`); hazır ikon kütüphanesi yok.

## Glifler

Glifler aletin diliyle çizilir: cetvel, çentik, gerekiyorsa halka, kare
düğüm. Kurallar (`specs/003-design-direction/contracts/glyphs.md`):

- 24 × 24 ızgara, içerik 2–22 arasında. Tek çizgi kalınlığı: 1.5.
- Köşe ve uçlar keskin (`square` uç, `miter` birleşim); yuvarlak köşe yok.
- Dolgu yalnızca kare düğümde. Eğri yalnızca gerçekten dairesel nesnede
  (pusula halkası).
- Ton paletten: `ink`, `muted`, `accent`. İkinci renk yok.
- Set: `success`, `info`, `warning`, `location`, `qibla`, `reminder`,
  `night`, `chevron`, `locate`, `settings` (üç cetvel, üç sürgü düğümü). Yeni glif bu kurallarla eklenir.
- Glif süs değildir: anlamı yanındaki metin veya ekran okuyucu etiketi taşır.
- Uyarı penceresi türüne göre glif seçer; başarı mesajında uyarı işareti
  çıkmaz.

## Widget ve splash

- Widget opak zeminli; renkleri palet, sayılar mono (`monospace`), köşe 8.
  Altın veya sabit koyu zemin yok.
- Splash ve widget uygulamayla **aynı kuralla** tema seçer: Güneş'ten önce
  ve Akşam'dan sonra koyu. Böylece açılışta yanlış renkte bir kare görünmez.
  Android 12'de (API 31–32) ilk açılış karesi sistemin gece ayarını izler (bilinen
  sınır).

## İlk açılış

Onboarding tek ekrandır. Üç adımlı akış (karşılama → ilçe → bildirim) iki
nedenle bırakıldı: her adım bir "Devam" dokunuşu istiyordu ve ilk ekran
bilgi taşımıyordu.

- **Bekleme yok.** GPS kendiliğinden denenir ama beklenmez; "İlçeyi kendim
  seçeceğim" her an açık. Bildirim izni "Başla"yı bloklamaz — diyalog JS'ten
  bağımsız ekranda kalır, geçiş hemen yapılır.
- **Kanıt, soru değil.** Seçim yapılır yapılmaz o ilçenin bugünkü altı vakti
  saç teli satırlarla listelenir, sıradaki vakit vurgu renginde. Kullanıcı
  kurulumu bitirmeden ürünün çıktısını görür.
- **Tek satır dilbilgisi.** "İSTANBUL · Değiştir" aynı hizada; seçim değişikliği
  ayrı bir düğme değil.

## Hareket

- Sadece `transform` ve `opacity`.
- Giriş: 180–220 ms. Modal 180 ms opaklık.
- Sürekli/sonsuz animasyon yok. Hareket bilgi taşımıyorsa eklenmez.
- Sistem animasyonları kapalıysa (`useReducedMotion`) süs hareketi yok:
  modal anında açılır.
- Pusula iğnesi yaya (spring) bağlanmaz; yön verisi zaten yumuşatılmış,
  iğne doğrudan çevrilir.

## Erişilebilirlik

- **Dokunma hedefi en az 48 × 48 dp** (`tokens.touchTarget`). Görseli
  küçük öğe `hitSlop` ile büyütülür. Basılabilir her şey `ui/Touchable`
  üzerinden geçer.
- **Yazı boyutu:** sistem yazı ölçeği %200'e kadar desteklenir; metin
  kesilmez, üst üste binmez. Kapsayıcıda sabit `height` yok, `minHeight`
  var; satırlar kırılır; ekranlar kaydırılabilir. Zaten büyük olan iki
  varyant (`numeric` 48, `measure` 34) en fazla 1.5 kat büyür
  (`maxFontSizeMultiplier`), 360 dp genişliğe sığsın diye.
- **Ekran okuyucu:** etiketler `src/i18n/tr.ts` içinden, Türkçe ve tam
  cümle: "Akşam, 17.42, sıradaki vakit"; "Akşam vaktine 1 saat 12 dakika
  kaldı". Saat "01:12" diye değil, kelimeyle okunur. Geri sayım etiketi
  dakikada bir güncellenir. Glifler ekran okuyucudan gizlidir.
- **Kontrast:** gövde metni 4.5:1, büyük metin ve grafik 3:1; iki temada da
  test edilir (`__tests__/theme/contrast.test.ts`).

## Metin

- Türkçe cümle düzeni: "İyi günler", "Namazdayım modu". Her kelimeyi büyütmek yok.
- Ekranlarda geliştirici bilgisi (koordinat, sürüm, hata kodu) gösterilmez.
- Emoji kullanılmaz; yerine glif.
- Kullanıcıya görünen her metin `src/i18n/tr.ts`'ten gelir; ekranda metin
  yazılmaz (test bunu denetler).
- Konum bir kez yazılır: il merkezi seçiliyse "İstanbul", ilçe seçiliyse
  "Kadıköy, İstanbul".
- Ton: sakin, kısa, buyurmayan.

## Sevk öncesi kontrol

1. Yeni bir renk/boyut ekledin mi? → `tokens.ts` / `palette.ts`'e ekle, ekrana yazma.
2. Küçük metin `inkSubtle` mı? → `inkMuted` olmalı.
3. Aynı hizada iki vurgu rengi var mı? → tek vurgu.
4. Boş/hata/yükleniyor durumları var mı?
5. Türkçe büyük harf kuralına uyuyor mu?
6. Açık ve koyu temada ayrı ayrı baktın mı?
7. Dokunma hedefi ≥ 48dp mi?
8. Hazır ikon değil, `ui/Glyph` mı?
9. Yazı ölçeği %200'de kesilen veya binen metin var mı?
10. Ekran okuyucu her satırı ve düğmeyi anlamlı okuyor mu?
11. Animasyonlar kapalıyken süs hareketi kalıyor mu?
12. Yatay ekranda bir şey kırpılıyor mu?

## Bilinen eksikler

- Yükleme durumu iskelet değil, dönen gösterge.
- Android 12'de (API 31–32) ilk splash karesi güneşe değil sistemin gece ayarına
  göre renklenir.
