# KalkKıl tanıtım sayfası

Astro ile tek sayfa: https://selcukozdemir23.github.io/KalkKil/

```bash
cd site
npm ci
npm run dev      # http://localhost:4321/KalkKil/
npm run deploy   # derle ve gh-pages dalına it
```

Yayın GitHub Actions kullanmaz: `deploy.sh` siteyi yerelde derler ve `gh-pages`
dalına sıradan bir commit atar. Pages ayarı: *Deploy from a branch → gh-pages / (root)*.

Sayfa da uygulama gibi dış kaynak kullanmaz: yazı tipleri `public/fonts/` içinde
(OFL), çerez ve analitik yok. Ekran görüntüleri `docs/screenshots/`'tan WebP'ye
çevrilir.
