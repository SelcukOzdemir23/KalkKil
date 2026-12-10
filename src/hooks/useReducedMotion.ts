import {useEffect, useState} from 'react';
import {AccessibilityInfo} from 'react-native';

/**
 * Sistem "animasyonları kaldır" ayarı açık mı?
 *
 * Açıksa süs hareketi yapılmaz (DESIGN.md "Hareket"). Ayar uygulama açıkken
 * değişirse izlenir. Okuma başarısız olursa hareket açık kabul edilir; bu,
 * ayarın bilinmediği durumda varsayılan sistem davranışıdır.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (active) {
          setReduced(value);
        }
      })
      .catch(() => {
        // Ayar okunamadı: varsayılan (hareket açık) kalır.
      });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduced,
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}
