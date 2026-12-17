# Porifera

Web portofolio interaktif Aden. Katalog utama berisi lima project, dan setiap
project punya folder serta halaman sendiri seperti katalog game browser.

## Struktur file

```text
index.html                         Katalog utama (etalase semua project)
vision-cam/index.html              Halaman Vision Cam (deteksi objek real-time)
neon-lane/index.html               Halaman game 3D Neon Lane
kuis-ngakak/index.html             Halaman Kuis Ngakak & Umum + timer fokus
virtual-pet-bim/index.html         Halaman Virtual Pet Bim
mini-piano/index.html              Halaman Mini Piano C4-C6
assets/
  css/
    style.css                      Semua gaya tampilan (dibagi per bagian dengan komentar)
  js/
    theme-init.js                  Tema awal, dijalankan paling pertama
    common.js                      Interaksi umum: toast, tema, jam WIB, kursor, filter
    vision-cam.js                  Logika Vision Cam
    neon-lane.js                   Logika game Neon Lane (Three.js)
    quiz.js                        Logika kuis dan timer fokus
    virtual-pet-bim.js             Logika Virtual Pet Bim
    mini-piano.js                  Logika Mini Piano
    vendor/
      three.min.js                 Library Three.js (jangan diedit manual)
```

Mau edit satu project? Buka folder project-nya untuk struktur halamannya,
dan file JavaScript dengan nama yang sama di `assets/js/` untuk logikanya.

## Cara menjalankan

Jalankan server lokal sederhana dari folder ini:

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`. Membuka `index.html` langsung juga bisa,
tetapi server lokal lebih mirip kondisi deploy.

Vision Cam membutuhkan izin kamera dan koneksi internet untuk memuat model
deteksi; video diproses lokal di browser dan tidak dikirim ke server.
