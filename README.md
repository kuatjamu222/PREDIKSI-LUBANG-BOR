# Prediksi Seam Bore Hole
Aplikasi web (PWA) untuk menghitung prediksi seam batubara dari data bore hole.

## Cara pasang di GitHub Pages
1. Buat repository baru, unggah semua file (index.html, app.js, style.css, data.json, manifest.json, icon.png).
2. Settings → Pages → Branch `main` / root → Save.
3. Buka `https://<username>.github.io/<repo>/` di Chrome.

## Rumus kolom (?) — dari Bahan_Aplikasi_PREDIK_HOLE.xlsx
- Tebal Semu = Ke − Dari
- Tebal Sebenarnya = Tebal Semu × cos(Derajat)
- Dari (prediksi) = Dari acuan + Arah × Jarak × tan(Derajat) + (Z prediksi − Z acuan)
- Ke (prediksi) = Dari prediksi + Tebal Semu

Contoh: DH 1 (45°, 5–8 m), jarak 100 m down-dip → DH2: Dari 105 m, Ke 108 m, tebal sebenarnya 2,12 m.

Sel berumus terkunci; data tersimpan otomatis di browser. Ekspor Excel (rumus aktif) dan PDF.
