# AGENTS.md — KalkKıl

KalkKıl: reklamsız, çevrimdışı, açık kaynak (MIT) bir Android namaz vakti uygulaması.
Vakitler cihazda hesaplanır; Diyanet'in yayımladığı ilçelerde Diyanet ile aynı dakikayı
gösterir, yayımlamadığı 135 ilçede ilçenin kendi konumundan hesaplar (anayasa II).
React Native 0.76 (bare) + TypeScript + Kotlin (widget, yerel kod).

## Kaynak sırası
1. `.specify/memory/constitution.md` — değişmez ilkeler. Çelişkide bu kazanır.
2. `specs/<NNN-özellik>/` — `spec.md` (ne), `plan.md` (nasıl), `tasks.md` (adımlar).
3. `docs/DESIGN.md` — görsel dil ve ses tonu (token'lar, bileşenler, yasaklar).
4. `docs/DECISIONS.md` — geri dönülmesi pahalı kararlar ve ölçümleri.

Spec'te olmayan bir şeyi kodlama. Belirsizlik varsa dur, kullanıcıya sor
(`/speckit-clarify` bunun için var).

## İş akışı (Spec Kit)
`/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks`
→ `/speckit-analyze` → `/speckit-implement`

Durum ve sıra: `docs/ROADMAP.md`. Bir özellik bitince satırı güncellenir.

## Git
- Tek ana dal: `main`. Doğrudan `main`'e commit yok.
- Spec işleri: Spec Kit'in açtığı `NNN-kisa-isim` branch'i.
  Spec dışı işler: `chore/…`, `fix/…`, `docs/…`.
- Conventional Commits: `feat(scope): …`, `fix`, `refactor`, `test`, `chore`, `docs`.
- Branch bitince: push → PR → kullanıcı onayı → `main`'e merge → branch silinir.

## Yapı
- `src/domain/`: saf iş mantığı (vakit hesabı, plan, kerahat, kıble). React ve
  yerel modül import etmez; testler `__tests__/domain/`.
- `src/features/*`: özellik ekranları ve bileşenleri (onboarding, prayer-times).
- `src/screens/`: sekme ekranları. `src/ui/`: tasarım sistemi primitifleri.
- `src/theme/`: token'lar, palet, güneşe göre tema. `src/i18n/tr.ts`: tüm metinler.
- `src/services/`: depolama, konum, bildirim, widget köprüsü.
- `src/data/districts.ts`: üretilir, elle düzenlenmez. Yayımlanan ilçeler
  `tools/build-districts.mjs`'e, `source: 'osm'` satırları (hesaplanan ilçeler)
  `tools/build-boundaries.mjs`'e aittir.
- `src/data/boundaries.ts`: OSM ilçe sınırları (ODbL), `tools/build-boundaries.mjs`
  üretir; rapor `docs/data/boundaries-report.md`.
- `android/app/src/main/java/com/kalkkil/`: widget, köprü, boot receiver (Kotlin).

## Merge öncesi zorunlu kontroller
```bash
npm ci
npm run typecheck
npm run lint -- --quiet
npm test
# native değişiklik varsa:
(cd android && ./gradlew assembleDebug)
# android/ veya bağımlılıklar değiştiyse (CI'da da çalışır):
npm run verify:privacy
```

## Kod kuralları
- `any` yok. Hata yutma yok; ya ele al ya da yukarı ilet.
- Renk, boşluk, yarıçap, font: yalnızca `src/theme/` token'ları.
- Kullanıcıya görünen her metin `src/i18n/tr.ts` üzerinden. Türkçe büyük/küçük harf
  kuralı (`İ/ı`), cümle düzeni.
- Vakit hesabına, ilçe verisine veya zaman domain'ine dokunan değişiklik
  `__tests__/domain/diyanet.test.ts`'i geçmek zorunda.
- Ağ isteği, analitik, reklam, Google Play Services / Firebase, ücretli SDK yok.
  Bağımlılıklar MIT veya eşdeğeri.
- Foreground servis yok. Canlı sayaç `Chronometer`, vakit geçişi `AlarmManager`.

## Ortam
- Android build: **JDK 17**, Android SDK 36, `ANDROID_HOME=~/Android/Sdk`.
  Makineye özel `org.gradle.java.home` repoya yazılmaz.
- Testler `TZ=Europe/Istanbul` ile koşar (`npm test` bunu ayarlar).
- Metro, yolda "ı" olduğu için durum sayfasında hata veriyor; debug build bu
  yüzden Metro'ya bağlanamayabilir. Emülatörde denemek için release APK'yı
  kullan (`./gradlew assembleRelease`, debug anahtarıyla imzalanır).
- Bildirim, widget ve izin davranışı fiziksel Android cihazda doğrulanır.
