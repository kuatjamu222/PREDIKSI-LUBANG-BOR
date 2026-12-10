# Prediksi Seam Bore Hole
Aplikasi web (PWA) untuk memprediksi posisi dan tebal seam batubara dari lubang bor acuan ke lubang bor prediksi, lengkap dengan peta lokasi.

## Cara pasang di GitHub Pages
1. Buat repository baru, unggah semua file (index.html, app.js, style.css, data.json, manifest.json, icon.png, README.md).
2. Settings → Pages → Branch `main` / root → Save.
3. Buka `https://<username>.github.io/<repo>/` di Chrome.

## Fitur
- Keterangan: Nama Perusahaan, Lokasi, Koordinat X/Y/Z (UTM WGS 84 atau geografis), Hari-Tanggal-Tahun.
- Peta lokasi DH acuan & DH prediksi dengan 3 pilihan tampilan: OpenStreetMap, Citra Satelit (Esri), Topografi (OpenTopoMap).
- Penampang vertikal skala sebenarnya.
- Ekspor Excel (rumus aktif) dan PDF; simpan/buka JSON.
- Pengaturan tema (Batubara, Laut, Malam) dan unggah gambar latar.

## Rumus kolom (?)
β = kemiringan bor dari horizontal (90° = vertikal), α = arah bor (azimuth), δ = dip batuan, φ = arah dip, θ = azimuth DH acuan → DH prediksi. Dari/Ke diukur sepanjang lubang.
- k = |sin δ·cos β·cos(α−φ) − cos δ·sin β|
- Tebal Semu = Ke − Dari
- Tebal Sebenarnya = Tebal Semu × k₁
- Dari prediksi = [sin δ̄·(Dari₁·cos β₁·cos(α₁−φ) − Jarak·cos(θ−φ)) − cos δ̄·((Z₂−Z₁) + Dari₁·sin β₁)] ÷ [sin δ̄·cos β₂·cos(α₂−φ) − cos δ̄·sin β₂], δ̄ = rata-rata dip
- Tebal Semu prediksi = Tebal Sebenarnya ÷ k₂
- Ke prediksi = Dari prediksi + Tebal Semu prediksi

Contoh bahan: vertikal, dip 45°, 5–8 m, jarak 100 m searah dip → DH2 105–108 m, tebal sebenarnya 2,12 m.
