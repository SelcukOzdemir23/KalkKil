import {useCallback, useEffect, useState} from 'react';
import {AppState} from 'react-native';
import {ReadinessItem, ReadinessSummary, readinessSummary} from '../domain/readiness';
import {readReadiness} from '../services/readiness';
import {setMakerConfirmed} from '../services/storage';

/** Hazırlık listesi; açılışta ve sistem ayarlarından dönünce yeniden okunur (FR-008). */
export function useReadiness(): {
  items: ReadinessItem[] | null;
  summary: ReadinessSummary | null;
  refresh: () => Promise<void>;
  confirmMaker: () => void;
} {
  const [items, setItems] = useState<ReadinessItem[] | null>(null);

  const refresh = useCallback(async () => {
    try {
      setItems(await readReadiness());
    } catch {
      // Okunamazsa liste gösterilmez; uygulamanın geri kalanı etkilenmez.
      setItems(null);
    }
  }, []);

  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refresh();
      }
    });
    return () => sub.remove();
  }, [refresh]);

  const confirmMaker = useCallback(() => {
    setMakerConfirmed();
    refresh();
  }, [refresh]);

  return {items, summary: items ? readinessSummary(items) : null, refresh, confirmMaker};
}
