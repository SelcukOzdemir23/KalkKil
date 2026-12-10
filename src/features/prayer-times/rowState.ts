import {PrayerEntry} from '../../domain/prayer';
import {A11Y_MESSAGES, PRAYER_LABELS, PrayerRowState} from '../../i18n/tr';
import type {TextTone} from '../../ui/Text';
import {formatTime} from '../../utils/format';

/**
 * Vakit satırının durumu; ana ekran ve ilk açılış aynı kuralı kullanır:
 * geçen soluk, sıradaki vurgulu, sonrakiler mürekkep.
 */
export function rowState(entry: PrayerEntry, nextKey: string | null | undefined): PrayerRowState {
  if (entry.key === nextKey) {
    return 'next';
  }
  return entry.isPassed ? 'passed' : 'later';
}

export const ROW_TONE: Record<PrayerRowState, {name: TextTone; time: TextTone}> = {
  passed: {name: 'muted', time: 'muted'},
  next: {name: 'accent', time: 'accent'},
  later: {name: 'primary', time: 'primary'},
};

/** Ekran okuyucu: "Akşam, 17.42, sıradaki vakit". */
export function rowLabel(entry: PrayerEntry, state: PrayerRowState): string {
  return A11Y_MESSAGES.prayerRow(PRAYER_LABELS[entry.key], formatTime(entry.time), state);
}
