# Prediksi Seam Bore Hole
Aplikasi web (PWA) untuk menghitung prediksi seam batubara dari data bore hole.

## Cara pasang di GitHub Pages
1. Buat repository baru, unggah semua file (index.html, app.js, style.css, data.json, manifest.json, icon.png).
2. Settings → Pages → Branch `main` / root → Save.
3. Buka `https://<username>.github.io/<repo>/` di Chrome.

## Rumus kolom (?)
δ = dip lapisan, β = kemiringan lubang bor dari horizontal (90° = vertikal), d = arah bor (+1 searah dip, −1 melawan dip), A = posisi lubang prediksi (+1 down-dip, −1 up-dip). Dari/Ke diukur sepanjang lubang.
- Tebal Semu = Ke − Dari
- Tebal Sebenarnya = Tebal Semu × sin(β − d·δ)
- Dari prediksi = [(Z₂ − Z₁) + Dari₁·sin β₁ + (A·Jarak − d₁·Dari₁·cos β₁)·tan δ] ÷ [sin β₂ − d₂·cos β₂·tan δ]
- Tebal Semu prediksi = Tebal Sebenarnya ÷ sin(β₂ − d₂·δ)
- Ke prediksi = Dari prediksi + Tebal Semu prediksi

Contoh: dip 45°, DH 1 vertikal 5–8 m, jarak 100 m down-dip → DH2 vertikal: 105–108 m, tebal sebenarnya 2,12 m.
Jika kedua lubang miring 60° melawan dip → DH2: 78,21–81,21 m, tebal sebenarnya 2,90 m.

Sel berumus terkunci; data tersimpan otomatis di browser. Ekspor Excel (rumus aktif) dan PDF.
