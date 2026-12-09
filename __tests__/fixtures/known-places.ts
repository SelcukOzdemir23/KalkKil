/**
 * Bilinen gerçek yerler ve içinde bulundukları ilçe.
 *
 * OSM verisinden bağımsız, elle seçildi: meydan, iskele, cami gibi ilçenin
 * ortasında kalan ve sınıra uzak noktalar. district-locate testinin "doğru
 * cevap" kaynağı budur; OSM'den türetilen noktalar burada yok.
 */
export interface KnownPlace {
  label: string;
  latitude: number;
  longitude: number;
  province: string;
  name: string;
}

export const KNOWN_PLACES: KnownPlace[] = [
  // İstanbul: Diyanet'in ayrı yayımlamadığı ilçeler
  {label: 'Büyükada iskele', latitude: 40.8745, longitude: 29.1285, province: 'İSTANBUL', name: 'ADALAR'},
  {label: 'Ataşehir Bulvarı', latitude: 40.9848, longitude: 29.1278, province: 'İSTANBUL', name: 'ATAŞEHİR'},
  {label: 'Bağcılar meydanı', latitude: 41.0389, longitude: 28.8566, province: 'İSTANBUL', name: 'BAĞCILAR'},
  {label: 'Bahçelievler', latitude: 41.0003, longitude: 28.8615, province: 'İSTANBUL', name: 'BAHÇELİEVLER'},
  {label: 'Bakırköy meydanı', latitude: 40.98, longitude: 28.8722, province: 'İSTANBUL', name: 'BAKIRKÖY'},
  {label: 'Bayrampaşa', latitude: 41.0465, longitude: 28.904, province: 'İSTANBUL', name: 'BAYRAMPAŞA'},
  {label: 'Barbaros meydanı', latitude: 41.043, longitude: 29.007, province: 'İSTANBUL', name: 'BEŞİKTAŞ'},
  {label: 'Beykoz merkez', latitude: 41.134, longitude: 29.092, province: 'İSTANBUL', name: 'BEYKOZ'},
  {label: 'Galata Kulesi', latitude: 41.0256, longitude: 28.9742, province: 'İSTANBUL', name: 'BEYOĞLU'},
  {label: 'Eyüp Sultan Camii', latitude: 41.048, longitude: 28.934, province: 'İSTANBUL', name: 'EYÜPSULTAN'},
  {label: 'Sultanahmet', latitude: 41.0055, longitude: 28.9768, province: 'İSTANBUL', name: 'FATİH'},
  {label: 'Gaziosmanpaşa meydanı', latitude: 41.0636, longitude: 28.9136, province: 'İSTANBUL', name: 'GAZİOSMANPAŞA'},
  {label: 'Güngören', latitude: 41.0225, longitude: 28.8725, province: 'İSTANBUL', name: 'GÜNGÖREN'},
  {label: 'Kadıköy Boğa', latitude: 40.99, longitude: 29.029, province: 'İSTANBUL', name: 'KADIKÖY'},
  {label: 'Kağıthane meydanı', latitude: 41.079, longitude: 28.972, province: 'İSTANBUL', name: 'KAĞITHANE'},
  {label: 'Şişli Camii', latitude: 41.0602, longitude: 28.9877, province: 'İSTANBUL', name: 'ŞİŞLİ'},
  {label: 'Tuzla merkez', latitude: 40.816, longitude: 29.3, province: 'İSTANBUL', name: 'TUZLA'},
  {label: 'Ümraniye', latitude: 41.03, longitude: 29.11, province: 'İSTANBUL', name: 'ÜMRANİYE'},
  {label: 'Üsküdar (spec SC-002)', latitude: 41.0255, longitude: 29.028, province: 'İSTANBUL', name: 'ÜSKÜDAR'},
  {label: 'Zeytinburnu', latitude: 40.994, longitude: 28.904, province: 'İSTANBUL', name: 'ZEYTİNBURNU'},

  // İstanbul: Diyanet'in yayımladığı ilçeler
  {label: 'Kartal meydanı', latitude: 40.888, longitude: 29.187, province: 'İSTANBUL', name: 'KARTAL'},
  {label: 'Silivri merkez', latitude: 41.073, longitude: 28.246, province: 'İSTANBUL', name: 'SİLİVRİ'},

  // Diğer büyükşehirler
  {label: 'Kızılay', latitude: 39.9208, longitude: 32.8541, province: 'ANKARA', name: 'ÇANKAYA'},
  {label: 'Konak Saat Kulesi', latitude: 38.4189, longitude: 27.1287, province: 'İZMİR', name: 'KONAK'},
  {label: 'Bursa Ulu Cami', latitude: 40.184, longitude: 29.062, province: 'BURSA', name: 'OSMANGAZİ'},
  {label: 'Kaleiçi', latitude: 36.8848, longitude: 30.7056, province: 'ANTALYA', name: 'MURATPAŞA'},
  {label: 'Mevlana Müzesi', latitude: 37.8708, longitude: 32.5048, province: 'KONYA', name: 'KARATAY'},
  {label: 'Gaziantep Kalesi', latitude: 37.066, longitude: 37.383, province: 'GAZİANTEP', name: 'ŞAHİNBEY'},

  // Büyükşehir olmayan illerin merkez ilçeleri
  {label: 'Bolu merkez', latitude: 40.735, longitude: 31.606, province: 'BOLU', name: 'BOLU'},
  {label: 'Kastamonu merkez', latitude: 41.378, longitude: 33.775, province: 'KASTAMONU', name: 'KASTAMONU'},
  {label: 'Sinop merkez', latitude: 42.026, longitude: 35.151, province: 'SİNOP', name: 'SİNOP'},
  {label: 'Nevşehir merkez', latitude: 38.625, longitude: 34.712, province: 'NEVŞEHİR', name: 'NEVŞEHİR'},
  {label: 'Çorum merkez', latitude: 40.55, longitude: 34.955, province: 'ÇORUM', name: 'ÇORUM'},
  {label: 'Selimiye Camii', latitude: 41.678, longitude: 26.559, province: 'EDİRNE', name: 'EDİRNE'},
  {label: 'Kırklareli merkez', latitude: 41.735, longitude: 27.225, province: 'KIRKLARELİ', name: 'KIRKLARELİ'},
  {label: 'Isparta merkez', latitude: 37.764, longitude: 30.556, province: 'ISPARTA', name: 'ISPARTA'},
  {label: 'Uşak merkez', latitude: 38.674, longitude: 29.405, province: 'UŞAK', name: 'UŞAK'},
  {label: 'Rize merkez', latitude: 41.025, longitude: 40.517, province: 'RİZE', name: 'RİZE'},
];
