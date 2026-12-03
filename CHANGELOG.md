# Changelog

Semua perubahan penting pada Portal Panduan Karirhub. Versi mengikuti
[Semantic Versioning](https://semver.org/lang/id/), dan setiap rilis diberi tag `vX.Y.Z`.

## [2.1.2] - 2026-12-03

`./update.sh` tidak lagi memasang ulang versi yang sudah terpasang. Tampilan situs tidak berubah.
**Setelah deploy:** tidak ada langkah tambahan. Jalankan `./update.sh` seperti biasa; skrip
memperbarui dirinya sendiri.

### Changed

- Bila isi situs sudah sama persis dengan hasil build `main`, `./update.sh` berhenti tanpa
  membuat cadangan atau menyalin ulang, lalu mencatatnya di `riwayat.log`. Cadangan pun hanya
  berisi keadaan sebelum perubahan yang benar-benar terjadi, sehingga `./update.sh pulihkan`
  selalu kembali ke versi sebelumnya.

## [2.1.1] - 2026-12-03

Memperbarui situs di VPS kini cukup dengan `./update.sh` di folder situs. Tampilan situs tidak
berubah.
**Setelah deploy:** pasang `update.sh` sekali di folder situs (lihat README, bagian
Deployment). Deploy versi ini sendiri sudah memakai skrip tersebut.

### Added

- `ops/update.sh` dan pemanggilnya, `ops/update.sh.example`. `./update.sh` mengambil `main`
  terbaru, menjalankan `npm ci` dan `npm run check`, menyimpan tiga cadangan terakhir, menyalin
  hasil build dengan `index.html` paling akhir, lalu mencocokkan dan mencatat hasilnya.
  `./update.sh pulihkan` mengembalikan situs ke cadangan terakhir.
- Tes untuk kedua skrip, serta `.gitattributes` yang menjaga akhir baris skrip shell tetap LF.

### Changed

- Bagian Deployment di README menjelaskan `update.sh`.

## [2.1.0] - 2026-12-03

Tampilan portal kini mengikuti keluarga layanan hub Kemnaker, dan halaman depan menyapa semua
pengguna Karirhub.
**Setelah deploy:** tidak ada langkah tambahan. Browser yang menyimpan favicon lama mungkin perlu
Ctrl+F5 sekali.

### Changed

- Favicon, ikon aplikasi, dan logo di header, halaman masuk, serta footer memakai simbol Karirhub
  putih di ubin biru `#339AF0`. Wordmark ditulis "Karir" tebal dan "hub" lebih tipis, seperti
  logo Karirhub.
- Warna situs pindah dari hijau ke biru Karirhub di mode terang, gelap, kontras tinggi, dan cetak.
  Teks dan tombol memakai biru yang lebih gelap agar kontrasnya tetap memenuhi WCAG 2.2 AA.
- Redaksi pembuka halaman depan, deskripsi mesin pencari, dan pratinjau tautan kini ditujukan
  bagi pencari kerja, pemberi kerja, dan admin.
- Gambar pratinjau tautan dibuat ulang dengan warna dan redaksi baru.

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
