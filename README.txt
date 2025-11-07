Perla Dental Operation - Yayına Hazır Transfer Paneli (Basit Demo)
--------------------------------------------------------------------

İçerik:
- index.html
- styles.css
- app.js
- README.txt

Özellikler:
- Giriş ekranı (kullanıcı: perla / şifre: 1234)
- Transfer alanları: Operation Time, Pick Up Time, Transfer Type, Flight No, Guest Name, From, To, Pax, Vehicle Type, Guide, Notes
- Kayıt ekleme / düzenleme / silme
- Dosya ekleme (resim / PDF) -> localStorage'da DataURL olarak saklanır (demo amaçlı)
- CSV içe/dışa aktarım
- Filtreleme (tarih, durum, arama)
- Yerel demo verileri ile gelir (ilk açılışta)

Yükleme (Vercel / Netlify / herhangi bir static host):
1) zip içeriğini olduğu gibi yükleyin (index.html kök dosya olmalı).
2) Vercel: yeni proje -> 'Deploy from Git' veya 'Import Project' yerine 'Drag & Drop' seçeneği ile zip'i yükleyin.
3) Netlify: 'Sites' -> 'Add new site' -> 'Deploy manually' -> zip'i sürükleyin.
4) Site yayınlanır ve size bir link verilir.

Notlar / Güvenlik:
- Bu demo tamamen client-side çalışır ve verileri tarayıcı localStorage'ında saklar. Gerçek hasta verileri ve canlı operasyon takibi için güvenli bir backend, kullanıcı yönetimi (Firebase/Supabase) ve dosya depolama (S3 veya benzeri) önerilir.
- Şifre şu anda sabittir; üretimde kullanıcı yönetimi eklenmelidir.
