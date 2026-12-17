# Porifera

Web portofolio interaktif Aden. Katalog utama berisi sembilan project, dan
setiap project punya folder serta halaman sendiri.

## Project

| Folder | Isi |
| --- | --- |
| `vision-cam/` | Deteksi objek real-time dari kamera / foto |
| `neon-lane/` | Game runner 3D |
| `kuis-ngakak/` | Kuis ngakak & umum + timer fokus |
| `pathfinding/` | Visualizer A* / BFS / Dijkstra |
| `gesture-cam/` | Menggambar di udara pakai gerakan tangan |
| `road-damage-lab/` | Simulasi deteksi kerusakan jalan (bukan model skripsi) |
| `sorting-visualizer/` | Visualizer algoritma sorting |
| `typing-race/` | Balapan ngetik kalimat receh |
| `mini-piano/` | Piano C4-C6 yang bisa dimainkan |

## Struktur file

```text
index.html                  Katalog utama (etalase, animasi GSAP + Motion + Lenis)
<project>/index.html        Halaman tiap project
assets/css/style.css        Semua gaya tampilan, dibagi per bagian dengan komentar
assets/js/common.js         Interaksi umum: toast, tema, jam WIB, kursor, filter
assets/js/etalase.js        Animasi etalase katalog
assets/js/<project>.js      Logika tiap project (nama file mengikuti project-nya)
assets/js/vendor/           Library pihak ketiga (jangan diedit manual)
```

Mau edit satu project? Buka folder project-nya untuk struktur halamannya,
dan file JavaScript dengan nama yang sama di `assets/js/` untuk logikanya.

## Cara menjalankan

```bash
python3 -m http.server 8000
```

lalu buka `http://localhost:8000`.

Vision Cam dan Gesture Cam membutuhkan izin kamera dan koneksi internet
untuk memuat modelnya; video diproses lokal di browser.
