# Ezan Vakitleri — tanıtım sitesi

Namaz vakitleri uygulamasının sitesi. Statik: sunucu, derleme ya da bağımlılık yok.

- `index.html` — sayfa
- `style.css`, `script.js` — tasarım ve etkileşim (kütüphane kullanılmıyor)
- `surahs.json`, `surah-1.json` … `surah-114.json` — Tevhid meali verisi (114 sûre, 6.236 ayet, 396 dipnot)
- `shots/` — uygulama ekran görüntüleri
- `ezanvakitleri.apk` — yerel kopya. Sitedeki indirme düğmesi GitHub Releases'teki dosyayı kullanır:
  https://github.com/yelnoiy/ezanvakitleri-site/releases/download/v5.1/ezanvakitleri.apk
  (GitHub Pages büyük ikili dosyaları bayat önbellekle servis edebildiği için APK Pages yerine Releases'te.)

## GitHub Pages

Ayarlar → Pages → Source: `Deploy from a branch` → Branch: `main`, klasör `/ (root)`.
Adres: `https://<kullanıcı>.github.io/<depo>/`

## Güncelleme

Yeni APK: `ezanvakitleri.apk` dosyasını değiştir ve `index.html` içindeki sürüm yazısını güncelle.
Meal verisi APK'daki `assets/quran-tr.json` dosyasından üretilir.
