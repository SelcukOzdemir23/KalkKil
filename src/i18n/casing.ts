/**
 * Türkçe büyük harf.
 *
 * `toUpperCase()` ve `textTransform: 'uppercase'` "i" harfini "I" yapar
 * ("Yenile" → "YENILE"). `toLocaleUpperCase('tr-TR')` motorun ICU verisine
 * bağlı; burada eşleme açıkça yapılır ki sonuç her ortamda aynı olsun.
 */
export function upperTr(text: string): string {
  return text.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
}
