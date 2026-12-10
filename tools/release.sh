#!/usr/bin/env bash
# İmzalı release APK'yı yerelde üretir; istenirse GitHub Release olarak yayımlar.
#
#   sh tools/release.sh            # derle, imzayı doğrula, dist/ altına koy
#   sh tools/release.sh --publish  # + etiket, push, GitHub Release
#
# Anahtar repoda ve GitHub'da değil, bu makinede durur:
#   ~/.config/kalkkil/kalkkil-release.jks
#   ~/.config/kalkkil/signing.properties  (storeFile, storePassword, keyAlias, keyPassword)
# Başka bir yer için: KALKKIL_SIGNING=/yol/signing.properties
#
# Anahtar kaybolursa uygulama güncellenemez: kullanıcılar kaldırıp yeniden kurmak
# zorunda kalır. İki dosyanın yedeği alınmalı.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROPS="${KALKKIL_SIGNING:-$HOME/.config/kalkkil/signing.properties}"
PUBLISH=0
[ "${1:-}" = "--publish" ] && PUBLISH=1

[ -f "$PROPS" ] || { echo "İmza dosyası yok: $PROPS" >&2; exit 1; }
prop() { grep -E "^$1=" "$PROPS" | head -1 | cut -d= -f2-; }

: "${ANDROID_HOME:=$HOME/Android/Sdk}"
export ANDROID_HOME
APKSIGNER="$(ls -d "$ANDROID_HOME"/build-tools/*/ | sort -V | tail -1)apksigner"

NAME="$(node -p "require('$ROOT/package.json').version")"
IFS='.' read -r MAJOR MINOR PATCH <<< "$NAME"
# 1.5.0 -> 10500. Her yayında artmalı; aynı kod güncellemeyi bozar.
CODE=$(( MAJOR * 10000 + MINOR * 100 + ${PATCH:-0} ))
TAG="v$NAME"
echo "Sürüm: $NAME ($CODE)"

if [ "$PUBLISH" = 1 ]; then
  [ "$(git -C "$ROOT" rev-parse --abbrev-ref HEAD)" = main ] || { echo "Yayın yalnızca main'den." >&2; exit 1; }
  [ -z "$(git -C "$ROOT" status --porcelain)" ] || { echo "Çalışma ağacı temiz değil." >&2; exit 1; }
  if git -C "$ROOT" rev-parse "$TAG" >/dev/null 2>&1; then
    echo "$TAG zaten var." >&2; exit 1
  fi
fi

(cd "$ROOT" && npm run -s verify:privacy)

(
  cd "$ROOT/android"
  ANDROID_KEYSTORE_PATH="$(prop storeFile)" \
  ANDROID_KEYSTORE_PASSWORD="$(prop storePassword)" \
  ANDROID_KEY_ALIAS="$(prop keyAlias)" \
  ANDROID_KEY_PASSWORD="$(prop keyPassword)" \
  ANDROID_VERSION_NAME="$NAME" \
  ANDROID_VERSION_CODE="$CODE" \
    ./gradlew assembleRelease -q
)

APK_SRC="$ROOT/android/app/build/outputs/apk/release/app-release.apk"
CERT="$("$APKSIGNER" verify --print-certs "$APK_SRC" | grep -i 'certificate DN' || true)"
echo "$CERT"
# Sessiz tuzak: keystore okunamazsa Gradle debug anahtarıyla imzalar.
if [ -z "$CERT" ] || echo "$CERT" | grep -qi 'CN=Android Debug'; then
  echo "APK release anahtarıyla imzalı değil." >&2; exit 1
fi

# APK'nın kendisi de INTERNET istememeli (anayasa I).
sh "$ROOT/tools/verify-privacy.sh" --apk "$APK_SRC"

mkdir -p "$ROOT/dist"
APK="$ROOT/dist/KalkKil-$TAG.apk"
cp "$APK_SRC" "$APK"
(cd "$ROOT/dist" && sha256sum "$(basename "$APK")" > "$(basename "$APK").sha256")
echo "Hazır: $APK"

[ "$PUBLISH" = 1 ] || exit 0

# Sürüm notu: CHANGELOG'daki "## [NAME]" bölümü.
NOTES="$(awk -v v="## [$NAME]" 'index($0,v)==1{f=1;next} /^## \[/{f=0} f' "$ROOT/CHANGELOG.md")"
[ -n "$NOTES" ] || { echo "CHANGELOG'da [$NAME] bölümü yok." >&2; exit 1; }

git -C "$ROOT" tag -a "$TAG" -m "KalkKıl $NAME"
git -C "$ROOT" push origin "$TAG"
gh release create "$TAG" "$APK" "$APK.sha256" --title "KalkKıl $NAME" --notes "$NOTES"
