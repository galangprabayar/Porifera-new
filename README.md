# Porifera

Web portofolio interaktif Aden. Katalog utama berisi lima project full halaman:
Vision Cam deteksi objek real-time, game 3D Neon Lane, Kuis Ngakak & Umum,
Virtual Pet Bim, dan Mini Piano.

## Struktur file

```text
index.html                         Struktur halaman: katalog + semua halaman project
assets/
  css/
    style.css                      Semua gaya tampilan (dibagi per bagian dengan komentar)
  js/
    theme-init.js                  Tema awal, dijalankan paling pertama
    router.js                      Perpindahan katalog <-> halaman project
    vision-cam.js                  Deteksi objek real-time dari kamera / foto
    neon-lane.js                   Game runner 3D (Three.js)
    catalog-and-quiz.js            Tema, jam, filter, kuis ngakak, timer fokus
    virtual-pet-bim.js             Maskot Virtual Pet Bim
    mini-piano.js                  Mini Piano C4-C6
    vendor/
      three.min.js                 Library Three.js (jangan diedit manual)
```

## Cara menjalankan

Buka `index.html` di browser, atau jalankan server lokal sederhana dari folder ini:

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`.

Vision Cam membutuhkan izin kamera dan koneksi internet untuk memuat model
deteksi; video diproses lokal di browser dan tidak dikirim ke server.
