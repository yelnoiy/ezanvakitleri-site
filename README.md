# Ezan Vakitleri — tanıtım sitesi

Namaz vakitleri uygulamasının sitesi. Statik: sunucu ya da derleme yok.

- `index.html`: sayfa
- `style.css`, `script.js`: cam tasarım, canlı gökyüzü, bölümler arası gezinme ve ekran destesi
- `vendor/adhan.min.js`: vakit hesabı (adhan-js 4.4.6, MIT)
- `shots/`: uygulama ekran görüntüleri
- `ezanvakitleri-v6.4.4.apk`: sitedeki indirme düğmelerinin verdiği uygulama dosyası (`app/` ile aynı arayüz, paket adı `com.ezanvakitleri.vakit`)
- `ezanvakitleri-v6.3.apk`: önceki sürüm (paket adı `com.aura.prayer`, başka anahtarla imzalı), sitede bağlantısı yok

- `app/`: uygulamanın web sürümü (iPhone'da ana ekrana eklenir). APK'nın `assets` klasöründen alındı; üstüne gelenler: `remake.css` ve `remake.js` (yeni görünüm), `zikir.js` ve `zikir.m4a` (zikir okuyucusu, metinler ve saniyeler), `web.css`, `web.js`, `sw.js`, `manifest.json` (tarayıcı ve ana ekran), `vendor/adhan.min.js` (vakit hesabı, adhan-js 4.4.6, MIT). Bir dosya değişince `app/sw.js` içindeki `SURUM` artırılmalı, yoksa telefonlar eskisini gösterir.

## GitHub Pages

Ayarlar → Pages → Source: `Deploy from a branch` → Branch: `main`, klasör `/ (root)`.
Adres: `https://<kullanıcı>.github.io/<depo>/`

## Güncelleme

Yeni APK: dosyayı sürüm numaralı yeni bir adla ekle (eski önbellek sorun çıkarmasın), eskisini sil;
`index.html` içindeki indirme bağlantılarını ve sürüm yazılarını güncelle.

APK'nın imza anahtarı depoda tutulmaz. Her sürüm aynı anahtarla imzalanmalı, yoksa telefon güncellemeyi eskisinin üstüne kurmaz (6.4.2'den beri yeni anahtar kullanılıyor).

### Otomatik güncelleme

Uygulama açılınca `surum.json`'a bakar (6 saatte bir), `kod` kendi sürüm kodundan büyükse APK'yı indirip `sha256` özetini denetler. Android 12+ ve kurulum izni varsa arka planda kurar, yoksa "Güncelle" şeridini gösterir. Kod: `android/Updater.java` (APK'da `classes2.dex`) ve `app/guncelle.js`.

Yeni sürüm yayımlarken: sürüm kodunu artır, aynı anahtarla imzala, paket adını (`com.ezanvakitleri.vakit`) değiştirme, APK ile birlikte `surum.json`'daki `kod`, `ad`, `apk` ve `sha256` alanlarını güncelle. Önceki APK'yı bir sürüm boyunca silme; o sırada indiren olabilir.

### Ezan

Sabah ezanı ve alarmı güneşten 60 dk önce (`SABAH_ONCE_DK`, `app/index.html`), İmsak ayrı satırda. Uygulama kapalıyken ezanı `android/AdhanService.java` okur; telefonu ters çevirmek, ekranı kapatmak ya da bildirimdeki "Ezanı sustur" keser. Alarmı `android/PrayerAlarmReceiver.java` karşılar.
