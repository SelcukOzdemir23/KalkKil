# Yayın

Uygulama mağazaya yüklenmiyor: imzalı APK GitHub Releases üzerinden yayınlanır.
İmza **yerelde** atılır; anahtar ne repoda ne GitHub'da durur.

## Anahtar

Android bir güncellemeyi ancak **aynı anahtarla** imzalanmışsa kurar. Anahtar
kaybolursa kullanıcılar yeni sürümü eskisinin üzerine kuramaz.

Anahtar bu makinede, LibreWake ile aynı düzende:

```
~/.config/kalkkil/kalkkil-release.jks      # PKCS12, alias "kalkkil", RSA 4096
~/.config/kalkkil/signing.properties       # storeFile, storePassword, keyAlias, keyPassword
```

- İki dosyanın da **yedeği** alınır (parola `signing.properties` içinde).
- Sertifika parmak izi (SHA-256):
  `48:27:CE:D2:0F:92:1B:E6:95:57:08:EA:6E:6D:A1:EC:B5:F0:C7:4F:E0:09:53:CF:D1:5B:0C:88:C4:6F:F2:46`
- Başka bir yerdeki dosya için: `KALKKIL_SIGNING=/yol/signing.properties`.

## Yayınla

1. `package.json` içindeki `version` artırılır; `CHANGELOG.md`'ye `## [x.y.z]`
   bölümü yazılır. PR → main.
2. main'de:

```bash
sh tools/release.sh            # yalnızca derle ve doğrula → dist/KalkKil-vX.Y.Z.apk
sh tools/release.sh --publish  # + etiket, push, GitHub Release (APK + sha256)
```

Script sırasıyla:

1. `verify:privacy` (manifest ve bağımlılıklar)
2. Sürümü `package.json`'dan türetir (`1.5.0` → `versionCode 10500`)
3. `assembleRelease`, anahtar `signing.properties`'ten
4. **İmza doğrulaması**: APK `CN=Android Debug` ile imzalıysa durur
5. `verify-privacy --apk`: APK'nın kendisi `INTERNET` istemiyor
6. `--publish` ile: `vX.Y.Z` etiketi, GitHub Release; notlar CHANGELOG'dan

GitHub Actions yayında kullanılmaz; yalnızca PR kontrolleri (`ci.yml`,
`privacy.yml`) çalışır.

> `versionCode` her yayında artmak zorunda.

Anahtar verilmezse `assembleRelease` debug anahtarıyla imzalar; bu yalnızca
geliştirme içindir, script bu durumu yakalar.
