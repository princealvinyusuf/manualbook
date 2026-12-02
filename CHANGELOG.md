# Changelog

Semua perubahan penting pada Portal Panduan Karirhub. Versi mengikuti
[Semantic Versioning](https://semver.org/lang/id/), dan setiap rilis diberi tag `vX.Y.Z`.

## [2.0.0] - 2026-12-02

Portal kini punya halaman depan publik. Panduan untuk admin dinas bisa dibaca tanpa kata
sandi, sedangkan handbook lengkap tetap dibuka lewat tombol Masuk.
**Setelah deploy:** tidak ada langkah tambahan; unggah isi `dist` seperti biasa.

### Added

- Halaman depan publik dengan panduan 3.4 (Menambahkan Admin untuk Daerah Anda) dan 3.5
  (Mencetak Kartu AK-1 dari Sisi Admin). Gambar layarnya dibuat ulang dengan data contoh
  dan menandai tombol yang harus diklik.
- Pengaturan tampil per panduan (`public` atau `restricted`) di `src/content/guides.ts`.
- Tombol Masuk di pojok kanan atas, serta tombol Beranda dan Keluar di handbook. Tombol
  Back browser berpindah antarhalaman portal tanpa keluar dari situs.
- Tautan bersama ke bagian handbook: pengunjung diberi tahu bagian yang dituju, lalu
  langsung dibawa ke bagian itu setelah masuk.
- Gambar panduan menyesuaikan lebar layar ponsel dan bisa diperbesar.
- Menu aksesibilitas di setiap halaman, mode gelap yang mengikuti perangkat, dan gaya
  cetak.
- Gambar pratinjau tautan, favicon, data terstruktur, dan alamat kanonis.
- Perintah `npm run check` dan `npm run hash-password`.

### Changed

- Handbook lengkap dimuat terpisah setelah masuk, sehingga halaman depan lebih ringan.
- Kata sandi disimpan sebagai hash bergaram; nilainya tidak lagi tertulis di kode,
  tes, atau README.
- Label antarmuka memakai kapitalisasi judul sesuai PUEBI.

### Fixed

- Daftar isi yang sedang tersembunyi tidak lagi menangkap fokus keyboard.
- Teks sekunder dan penanda fokus memenuhi kontras minimum WCAG 2.2 AA.
- Tombol ikon berukuran minimal 44 piksel agar mudah disentuh.

## [1.0.0] - 2026-11-23

Portal handbook Karirhub dengan gerbang kata sandi di browser, daftar isi, dan
pencarian.
