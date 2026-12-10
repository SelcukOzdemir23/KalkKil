# KalkKıl

Reklamsız, çevrimdışı, Diyanet'in yayımladığı ilçelerde Diyanet ile aynı dakikayı gösteren namaz vakti uygulaması.

Android · React Native · Kotlin widget · MIT

<p>
  <img src="docs/screenshots/home-light.png" width="230" alt="Ana ekran" />
  <img src="docs/screenshots/home-dark.png" width="230" alt="Akşam" />
  <img src="docs/screenshots/onboarding.png" width="230" alt="İlk açılış" />
  <img src="docs/screenshots/qibla-light.png" width="230" alt="Kıble" />
</p>

**Üç kural:** reklam yok · konum cihazdan çıkmaz · vakitler Diyanet ile aynı dakikada
(Diyanet'in yayımladığı ilçelerde; diğerleri için bkz. [Doğruluk](#doğruluk)).

## Özellikler

- **Vakitler** — Diyanet yöntemiyle cihazda hesaplanır. Uçak modunda çalışır.
- **İlçe bazlı konum** — 1076 ilçe; GPS sadece önerir, hangi ilçenin içinde
  olduğunuzu cihazdaki ilçe sınırlarıyla bulur, emin değilse söyler. Başka bir
  ilçeye gittiğinizde uygulamayı açınca değiştirmeyi önerir. Arama “kadikoy” ile
  de bulur.
- **Gün Çizgisi** — Günü dikey, zamanla orantılı eksen olarak gösterir: vakitler
  düğüm, saatler numaralı çentik, kerahat aralıkları şerit. Kalan süre hem sayı
  hem uzunluk.
- **Widget** — `Chronometer` ile canlı geri sayım; arka planda servis yok,
  uygulama açılmasa da 7 gün doğru kalır.
- **Bildirimler** — Vakit bazında, 5/15/30 dk önce veya tam vaktinde.
- **Kıble** — eğim telafili, gerçek kuzeye göre; pusula şaşınca söyler.
- **Kerahat vakitleri**, **gün ışığına göre tema**.

## Doğruluk

Diyanet'in yayınladığı saatlere göre, doğru koordinatla sapma **0–1 dk**.
İlçe koordinatları açık kaynaklarda yok; Diyanet'in kendi saatlerinden en küçük
karelerle geri çözüldü — 868 ilçede eğitim penceresi ±1 dk, pencere dışı ±2 dk.
Ayrıntı: [docs/DECISIONS.md](docs/DECISIONS.md) · [`tools/build-districts.mjs`](tools/build-districts.mjs)

Diyanet 208 ilçe için (ör. Kadıköy, Üsküdar, Çankaya) ayrı vakit yayımlamıyor; Diyanet
uygulaması bu ilçelerde il merkezinin vaktini gösterir. KalkKıl bu ilçelerin vaktini
ilçenin kendi konumundan hesaplar ve ekranda bunu not olarak yazar; Diyanet
uygulamasından 1–2 dk farklı olabilir. Bu 208 kaydın 73'ü yayımlanan bir ilçenin
ikinci yazımıdır (ör. il "MERKEZ" kayıtları) ve yayımlanan koordinatı kullanır; gerçekten
hesaplanan 135 ilçedir. Ölçüm: [docs/data/boundaries-report.md](docs/data/boundaries-report.md).

## İnternet izni yok

"Konum cihazdan çıkmaz" bir söz değil, kontrol edilebilir bir gerçek: yayınlanan
APK internet izni istemez, yani hiçbir veri gönderemez. APK'yı kurmadan önce
kendin bakabilirsin:

```bash
aapt2 dump permissions kalkkil-v1.5.0.apk | grep INTERNET   # hiçbir şey yazmaz
```

Uygulama Google Play Services veya Firebase da içermez; Google servisi olmayan
telefonlarda çalışır. Geliştirirken ikisini birden `npm run verify:privacy`
denetler; aynı kontrol her sürümde ve ilgili her PR'da otomatik çalışır.

## Harita verisi

İlçe sınırları ve hesaplanan ilçelerin konumu **© OpenStreetMap katkıcıları**
verisinden türetildi ve [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
ile lisanslıdır: [`src/data/boundaries.ts`](src/data/boundaries.ts),
[`src/data/BOUNDARIES-LICENSE.md`](src/data/BOUNDARIES-LICENSE.md). Yeniden üretmek için
`node tools/build-boundaries.mjs`. Uygulamanın kodu MIT kalır.

## Kurulum

Node 18+, **JDK 17**, Android SDK 36.

```bash
npm install
npm run android
```

## Doğrulama

```bash
npm run typecheck && npm run lint -- --quiet && npm test
cd android && ./gradlew assembleDebug
```

## Belgeler

- [Constitution](.specify/memory/constitution.md) — değişmez ilkeler (Spec Kit)
- [docs/ROADMAP.md](docs/ROADMAP.md) — özellikler ve durumları
- [AGENTS.md](AGENTS.md) — geliştirme akışı ve kurallar
- [docs/DESIGN.md](docs/DESIGN.md) — palet, tipografi, bileşen kuralları
- [docs/DECISIONS.md](docs/DECISIONS.md) — kararlar ve ölçümler
- [docs/RELEASE.md](docs/RELEASE.md) — imzalı APK, GitHub Releases
- [CHANGELOG.md](CHANGELOG.md)

Yazı tipleri: [Archivo](https://github.com/Omnibus-Type/Archivo) ve
[IBM Plex Mono](https://github.com/IBM/plex) — SIL OFL 1.1, lisans metinleri
[`assets/fonts/licenses/`](assets/fonts/licenses/).

MIT — [LICENSE](LICENSE)

