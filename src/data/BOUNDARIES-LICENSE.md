# İlçe sınırları — lisans

`src/data/boundaries.ts` ve `src/data/districts.ts` içindeki `source: 'osm'` koordinatları
OpenStreetMap verisinden türetilmiştir.

**© OpenStreetMap katkıcıları** — https://www.openstreetmap.org/copyright

Bu türetilmiş veritabanı [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
ile lisanslıdır. Kullanabilir, paylaşabilir ve değiştirebilirsiniz; atıf yapmanız ve
değiştirdiğiniz veritabanını aynı lisansla paylaşmanız gerekir.

ODbL yalnızca bu veriyi kapsar. KalkKıl'ın kaynak kodu MIT lisanslıdır ([LICENSE](../../LICENSE)).

## Kaynak ve yeniden üretme

- Kaynak: OpenStreetMap, `boundary=administrative`, `admin_level=4` (il) ve `admin_level=6`
  (ilçe), Overpass API üzerinden.
- Veri tarihi: `boundaries.ts` başlığında ve `OSM_TIMESTAMP` sabitinde.
- İşlem: halkalar birleştirilir, Douglas–Peucker ile sadeleştirilir (~30 m), 1e-4° polyline
  olarak kodlanır. Ayrıntı ve ölçüm: [docs/data/boundaries-report.md](../../docs/data/boundaries-report.md).
- Yeniden üretmek: `node tools/build-boundaries.mjs` (ağ gerekir; uygulama ağa çıkmaz).
