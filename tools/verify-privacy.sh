#!/bin/sh
# Gizlilik iddiasını doğrular (specs/001-privacy-proof/contracts/verify-privacy.md).
#
#   1. Release manifest'inde android.permission.INTERNET yok.
#   2. Release bağımlılıklarında Google Play Services / Play / Firebase yok.
#   3. (--apk verilirse) APK'nın kendisi INTERNET istemiyor.
#
# Bütün adımlar çalışır, her biri OK/FAIL yazar; biri bile FAIL ise çıkış kodu 1.
# Depo kökünden çalıştırılır. JDK 17 ve ANDROID_HOME gerekir.

set -u

APK=""
while [ $# -gt 0 ]; do
  case "$1" in
    --apk)
      APK="${2:-}"
      shift 2
      ;;
    *)
      echo "Kullanım: $0 [--apk <apk-yolu>]" >&2
      exit 2
      ;;
  esac
done

ROOT=$(cd "$(dirname "$0")/.." && pwd)
cd "$ROOT" || exit 2

if [ -z "${ANDROID_HOME:-}" ]; then
  echo "ANDROID_HOME tanımlı değil." >&2
  exit 2
fi

FAILED=0
MERGED=android/app/build/intermediates/merged_manifests/release/processReleaseManifest/AndroidManifest.xml
REPORT=android/app/build/outputs/logs/manifest-merger-release-report.txt
DENY='com\.google\.android\.gms|com\.google\.firebase|com\.google\.android\.play'

# 1. Birleşmiş release manifest'i
echo "==> Release manifest"
LOG=$(mktemp)
# Manifest birleştirme JS paketini de üretiyor; Hermes uyarıları gürültü, yalnızca hata olursa gösterilir.
if (cd android && ./gradlew -q :app:processReleaseMainManifest) >"$LOG" 2>&1; then
  if grep -q 'android.permission.INTERNET' "$MERGED"; then
    echo "FAIL: release manifest declares android.permission.INTERNET"
    grep -A3 'uses-permission#android.permission.INTERNET' "$REPORT" 2>/dev/null | sed 's/^/  /'
    FAILED=1
  else
    echo "OK: no android.permission.INTERNET"
  fi
else
  echo "FAIL: could not merge the release manifest"
  tail -20 "$LOG" | sed 's/^/  /'
  FAILED=1
fi
rm -f "$LOG"

# 2. Release çalışma zamanı bağımlılıkları
echo "==> Release dependencies"
DEPS=$(mktemp)
if (cd android && ./gradlew -q :app:dependencies --configuration releaseRuntimeClasspath) >"$DEPS" 2>&1; then
  FOUND=$(grep -oE "($DENY)[a-zA-Z0-9._-]*:[a-zA-Z0-9._-]+(:[a-zA-Z0-9._-]+)?" "$DEPS" | sort -u)
  if [ -n "$FOUND" ]; then
    echo "$FOUND" | while read -r ART; do
      echo "FAIL: proprietary dependency $ART"
    done
    # Bağımlılığı getiren üst düğümü göster: girintisiz ilk satırlar proje modülleri.
    awk '
      /^[+\\]--- / { top = $0 }
      /com[.]google[.](android[.]gms|firebase|android[.]play)/ { if (top != last) { print "  via " top; last = top } }
    ' "$DEPS"
    FAILED=1
  else
    echo "OK: no Google Play Services / Play / Firebase"
  fi
else
  echo "FAIL: could not resolve release dependencies"
  sed 's/^/  /' "$DEPS" | tail -20
  FAILED=1
fi
rm -f "$DEPS"

# 3. APK (isteğe bağlı)
if [ -n "$APK" ]; then
  echo "==> APK permissions ($APK)"
  AAPT2=$(ls -d "$ANDROID_HOME"/build-tools/*/aapt2 2>/dev/null | sort -V | tail -1)
  if [ -z "$AAPT2" ] || [ ! -f "$APK" ]; then
    echo "FAIL: aapt2 or APK not found"
    FAILED=1
  elif "$AAPT2" dump permissions "$APK" | grep -q 'android.permission.INTERNET'; then
    echo "FAIL: APK declares android.permission.INTERNET"
    FAILED=1
  else
    echo "OK: APK does not declare android.permission.INTERNET"
  fi
fi

exit $FAILED
