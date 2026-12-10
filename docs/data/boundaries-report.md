# İlçe sınırları raporu

Üreten: `tools/build-boundaries.mjs` · OSM verisi: 2026-12-09T18:44:05Z · Lisans: ODbL 1.0
(© OpenStreetMap katkıcıları)

## Özet

| | |
|---|---|
| OSM ilçe ilişkisi | 975 |
| Eşleşen kayıt | 973 / 1003 |
| Sınırı olmayan büyükşehir il merkezi kaydı | 30 (beklenen) |
| `boundaries.ts` boyutu | 1067 KB (sınır 2048 KB) |
| Sadeleştirme | 0.0003° |
| Hesaplanan ilçe koordinatı | 135 / 135 |
| Kopya kayıt (takma ad) | 73 |
| Durum | Geçti |

## Karar 5 doğrulaması

Yöntem, Diyanet'in yayımladığı ilçelerin koordinatını il merkezinden tahmin edip tahmin
edilen koordinattan hesaplanan vakitleri, çözülmüş koordinattan (Diyanet ile ±1 dk tutan)
hesaplananlarla karşılaştırır. Her ilçe için 12 gün × 6 vakit içindeki en büyük fark.

| Yöntem | İlçe | Medyan | En kötü | Dağılım |
|---|---|---|---|---|
| İl çerçevesi: ref(il) + (merkez(ilçe) − merkez(il)) | 787 | 1 dk | 3 dk | 0 dk: 15, 1 dk: 716, 2 dk: 52, 3 dk: 4 |
| Sabit kayma: merkez(ilçe) − 0.24° enlem | 787 | 1 dk | 3 dk | 0 dk: 5, 1 dk: 762, 2 dk: 19, 3 dk: 1 |

Seçilen: **il çerçevesi**.

## Aynı ilçenin kopyaları (listeden çıkarıldı, `DISTRICT_ALIASES`)

- ADIYAMAN/MERKEZ → ADIYAMAN/ADIYAMAN
- AFYONKARAHİSAR/MERKEZ → AFYONKARAHİSAR/AFYONKARAHİSAR
- AĞRI/DOĞUBAYAZIT → AĞRI/DOĞUBEYAZIT
- AĞRI/MERKEZ → AĞRI/AĞRI
- AKSARAY/MERKEZ → AKSARAY/AKSARAY
- AMASYA/MERKEZ → AMASYA/AMASYA
- ARDAHAN/MERKEZ → ARDAHAN/ARDAHAN
- ARTVİN/MERKEZ → ARTVİN/ARTVİN
- AYDIN/YENİPAZAR → AYDIN/YENİPAZAR (A)
- BARTIN/MERKEZ → BARTIN/BARTIN
- BATMAN/MERKEZ → BATMAN/BATMAN
- BAYBURT/MERKEZ → BAYBURT/BAYBURT
- BİLECİK/MERKEZ → BİLECİK/BİLECİK
- BİNGÖL/MERKEZ → BİNGÖL/BİNGÖL
- BİTLİS/MERKEZ → BİTLİS/BİTLİS
- BOLU/MERKEZ → BOLU/BOLU
- BURDUR/KEMER → BURDUR/KEMER (B)
- BURDUR/MERKEZ → BURDUR/BURDUR
- BURSA/BÜYÜKORHAN → BURSA/BÜYÜK ORHAN
- BURSA/MUSTAFAKEMALPAŞA → BURSA/MUSTAFA KEMALPAŞA
- ÇANAKKALE/MERKEZ → ÇANAKKALE/ÇANAKKALE
- ÇANKIRI/MERKEZ → ÇANKIRI/ÇANKIRI
- ÇORUM/MERKEZ → ÇORUM/ÇORUM
- DÜZCE/MERKEZ → DÜZCE/DÜZCE
- EDİRNE/MERKEZ → EDİRNE/EDİRNE
- ELAZIĞ/MERKEZ → ELAZIĞ/ELAZIĞ
- ERZİNCAN/MERKEZ → ERZİNCAN/ERZİNCAN
- GİRESUN/MERKEZ → GİRESUN/GİRESUN
- GÜMÜŞHANE/MERKEZ → GÜMÜŞHANE/GÜMÜŞHANE
- HAKKARİ/MERKEZ → HAKKARİ/HAKKARİ
- IĞDIR/MERKEZ → IĞDIR/IĞDIR
- ISPARTA/AKSU → ISPARTA/AKSU (I)
- ISPARTA/MERKEZ → ISPARTA/ISPARTA
- ISPARTA/ŞARKİKARAAĞAÇ → ISPARTA/ŞARKİ KARAAĞAÇ
- ISPARTA/YENİŞARBADEMLİ → ISPARTA/YENİSAR BADEMLİ
- KARABÜK/MERKEZ → KARABÜK/KARABÜK
- KARABÜK/OVACIK → KARABÜK/OVACIK (K)
- KARABÜK/YENİCE → KARABÜK/YENİCE (K)
- KARAMAN/MERKEZ → KARAMAN/KARAMAN
- KARS/MERKEZ → KARS/KARS
- KASTAMONU/BOZKURT → KASTAMONU/BOZKURT (K)
- KASTAMONU/MERKEZ → KASTAMONU/KASTAMONU
- KASTAMONU/PINARBAŞI → KASTAMONU/PINARBAŞI (K)
- KIRIKKALE/MERKEZ → KIRIKKALE/KIRIKKALE
- KIRKLARELİ/MERKEZ → KIRKLARELİ/KIRKLARELİ
- KIRŞEHİR/MERKEZ → KIRŞEHİR/KIRŞEHİR
- KİLİS/MERKEZ → KİLİS/KİLİS
- KÜTAHYA/MERKEZ → KÜTAHYA/KÜTAHYA
- MALATYA/KALE → MALATYA/KALE (M)
- MUŞ/MERKEZ → MUŞ/MUŞ
- NEVŞEHİR/MERKEZ → NEVŞEHİR/NEVŞEHİR
- NİĞDE/MERKEZ → NİĞDE/NİĞDE
- OSMANİYE/MERKEZ → OSMANİYE/OSMANİYE
- RİZE/MERKEZ → RİZE/RİZE
- SAMSUN/AYVACIK → SAMSUN/AYVACIK (S)
- SİİRT/MERKEZ → SİİRT/SİİRT
- SİNOP/MERKEZ → SİNOP/SİNOP
- SİVAS/ALTINYAYLA → SİVAS/ALTINYAYLA(S)
- SİVAS/MERKEZ → SİVAS/SİVAS
- ŞIRNAK/MERKEZ → ŞIRNAK/ŞIRNAK
- TEKİRDAĞ/MARMARAEREĞLİSİ → TEKİRDAĞ/M.EREĞLİSİ
- TOKAT/MERKEZ → TOKAT/TOKAT
- TOKAT/PAZAR → TOKAT/PAZAR (T)
- TRABZON/KÖPRÜBAŞI → TRABZON/KÖPRÜBAŞI (T)
- TUNCELİ/MERKEZ → TUNCELİ/TUNCELİ
- UŞAK/MERKEZ → UŞAK/UŞAK
- VAN/EDREMİT → VAN/EDREMİT (V)
- VAN/SARAY → VAN/SARAY (V)
- YALOVA/MERKEZ → YALOVA/YALOVA
- YOZGAT/AYDINCIK → YOZGAT/AYDINCIK (Y)
- YOZGAT/MERKEZ → YOZGAT/YOZGAT
- ZONGULDAK/EREĞLİ → ZONGULDAK/KARADENİZ EREĞLİ
- ZONGULDAK/MERKEZ → ZONGULDAK/ZONGULDAK

## Eşleşmeyen kayıtlar (districts.ts → OSM)

Yok.

## Eşleşmeyen OSM ilçeleri

- Περιφερειακή Ενότητα Καλύμνου (MUGLA, rel 5324202)
- Kara Ada (MUGLA, rel 19258534)

## İli belirlenemeyen OSM ilçeleri

Yok.

## Kapanmayan halkalar

Yok.

## Merkezi sınırın dışında kalan ya da merkez düğümü olmayan ilçeler (iç noktaya taşındı)

- AKSARAY/SARIYAHSI (merkez düğümü yok)
- AKSARAY/GUZELYURT (merkez düğümü yok)
- NIGDE/CAMARDI (merkez düğümü yok)
- ADANA/TUFANBEYLI (merkez düğümü yok)
- AGRI/TASLICAY (merkez düğümü yok)
- HATAY/REYHANLI (merkez düğümü yok)
- HATAY/DORTYOL (merkez düğümü yok)
- MERSIN/SILIFKE (merkez düğümü yok)
- ANTALYA/KORKUTELI (merkez düğümü yok)
- KONYA/AKSEHIR (merkez düğümü yok)
- KONYA/SARAYONU (merkez düğümü yok)
- KONYA/KARAPINAR (merkez düğümü yok)
- KONYA/DERBENT (merkez düğümü yok)
- KONYA/SEYDISEHIR (merkez düğümü yok)
- KONYA/ILGIN (merkez düğümü yok)
- ISPARTA/AKSU (merkez düğümü yok)
- ISPARTA/KECIBORLU (merkez düğümü yok)
- KAHRAMANMARAS/NURHAK (merkez düğümü yok)
- KAHRAMANMARAS/EKINOZU (merkez düğümü yok)
- KILIS/POLATELI (merkez düğümü yok)
- ADIYAMAN/CELIKHAN (merkez düğümü yok)
- AYDIN/DIDIM (merkez düğümü yok)
- DENIZLI/KALE (merkez düğümü yok)
- AFYONKARAHISAR/DINAR (merkez düğümü yok)
- AFYONKARAHISAR/IHSANIYE (merkez düğümü yok)
- AFYONKARAHISAR/SANDIKLI (merkez düğümü yok)
- AFYONKARAHISAR/KIZILOREN (merkez düğümü yok)
- TOKAT/ALMUS (merkez düğümü yok)
- TOKAT/YESILYURT (merkez düğümü yok)
- TOKAT/ARTOVA (merkez düğümü yok)
- TOKAT/PAZAR (merkez düğümü yok)
- TOKAT/ZILE (merkez düğümü yok)
- SANLIURFA/AKCAKALE (merkez düğümü yok)
- SANLIURFA/HARRAN (merkez düğümü yok)
- DIYARBAKIR/ERGANI (merkez düğümü yok)
- DIYARBAKIR/HANI (merkez düğümü yok)
- SIRNAK/BEYTUSSEBAP (merkez düğümü yok)
- SIRNAK/ULUDERE (merkez düğümü yok)
- VAN/GEVAS (merkez düğümü yok)
- VAN/MURADIYE (merkez düğümü yok)
- VAN/CALDIRAN (merkez düğümü yok)
- VAN/OZALP (merkez düğümü yok)
- ELAZIG/KARAKOCAN (merkez düğümü yok)
- ELAZIG/BASKIL (merkez düğümü yok)
- ELAZIG/KEBAN (merkez düğümü yok)
- ELAZIG/SIVRICE (merkez düğümü yok)
- ARTVIN/BORCKA (merkez düğümü yok)
- GIRESUN/ALUCRA (merkez düğümü yok)
- ORDU/PERSEMBE (merkez düğümü yok)
- CORUM/LACIN (merkez düğümü yok)
- CORUM/ORTAKOY (merkez düğümü yok)
- KASTAMONU/TOSYA (merkez düğümü yok)
- KASTAMONU/DEVREKANI (merkez düğümü yok)
- SINOP/DURAGAN (merkez düğümü yok)
- SINOP/SARAYDUZU (merkez düğümü yok)
- BARTIN/KURUCASILE (merkez düğümü yok)
- ZONGULDAK/KARADENIZEREGLI (merkez düğümü yok)
- KIRKLARELI/DEMIRKOY (merkez düğümü yok)
- KIRKLARELI/PINARHISAR (merkez düğümü yok)
- CANAKKALE/GELIBOLU (merkez düğümü yok)
- CANAKKALE/LAPSEKI (merkez düğümü yok)
- CANAKKALE/GOKCEADA (merkez düğümü yok)
- YALOVA/ARMUTLU (merkez düğümü yok)
- TUNCELI/HOZAT (merkez düğümü yok)
- TUNCELI/MAZGIRT (merkez düğümü yok)
- TUNCELI/PULUMUR (merkez düğümü yok)
- RIZE/RIZE (merkez düğümü yok)
- ARDAHAN/CILDIR (merkez düğümü yok)
- ARDAHAN/ARDAHAN (merkez düğümü yok)

## Takma adlar

- AGRI/DOGUBAYAZIT → DOGUBEYAZIT
- KIRIKKALE/BALISIH → BALISEYH
- TUNCELI/NAZMIYE → NAZIMIYE
- TEKIRDAG/MARMARAEREGLISI → MEREGLISI
- ZONGULDAK/EREGLI → KARADENIZEREGLI
