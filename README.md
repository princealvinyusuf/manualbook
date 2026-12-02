# Portal Panduan Karirhub

Portal web responsif berisi panduan resmi penggunaan Karirhub bagi pencari kerja, pemberi
kerja, dan admin. Halaman depan terbuka untuk umum dan berisi panduan publik, sedangkan
handbook lengkap dibuka lewat tombol **Masuk** di pojok kanan atas.

Alamat live: https://paskerid.kemnaker.go.id/manualbook/

## Isi Portal

- **Panduan publik** di halaman depan. Saat ini:
  - 3.4 Menambahkan Admin untuk Daerah Anda
  - 3.5 Mencetak Kartu AK-1 dari Sisi Admin
- **Handbook lengkap**: handbook admin, manualbook pengguna, serta troubleshooting dan
  FAQ. Konten, tabel, dan gambarnya dihasilkan dari dokumen DOCX sumber, dan baru
  tampil setelah masuk.
- **Menu aksesibilitas** di setiap halaman: ukuran teks, jarak teks, huruf mudah dibaca,
  kontras tinggi, mode gelap, filter warna, sorot tautan, pemandu baca, kursor besar,
  hentikan animasi, sembunyikan gambar, dan bacakan halaman. Pilihan pembaca disimpan di
  browser masing-masing.

## Menjalankan Aplikasi

```bash
npm install
npm run dev
```

## Perintah

- `npm run dev` — menjalankan server pengembangan.
- `npm run check` — lint, tes, dan build sekaligus. Jalankan sebelum commit.
- `npm test` — menjalankan pengujian.
- `npm run lint` — memeriksa kualitas kode.
- `npm run build` — membuat hasil produksi di `dist`.
- `npm run convert:docx` — menghasilkan ulang handbook lengkap dari lokasi DOCX bawaan.
- `npm run convert:docx -- "C:\lokasi\dokumen.docx"` — memakai DOCX lain.
- `npm run hash-password -- "kata sandi baru"` — membuat hash untuk mengganti kata
  sandi (lihat di bawah).

## Panduan Publik dan Terbatas

Setiap panduan terdaftar di `src/content/guides.ts`, dengan isi langkah dan gambarnya
di `src/content/guides/`. Kolom `visibility` menentukan tempat panduan tampil:

- `'public'` — tampil di halaman depan untuk semua pengunjung;
- `'restricted'` — hanya tampil setelah masuk, dengan tanda **Terbatas**.

Ubah nilainya, jalankan `npm run check`, lalu build dan deploy ulang.

Gambar layar dalam panduan dibuat ulang dengan HTML dan data contoh, sehingga tidak ada
data pribadi asli yang tersimpan. Tes memeriksa bahwa setiap email di panduan adalah
alamat contoh. Elemen yang harus diklik pada gambar diberi kelas `k-target` agar tampil
dengan lingkaran penanda.

Setiap panduan punya alamat langsung, misalnya
`https://paskerid.kemnaker.go.id/manualbook/#3-4-menambahkan-admin-untuk-daerah-anda`.

## Akses Handbook Lengkap

Kata sandi dibagikan oleh pengelola portal dan tidak ditulis di repositori. Kode hanya
menyimpan hash bergaram dari kata sandi tersebut di `src/lib/access.ts`. Untuk
menggantinya:

1. Jalankan `npm run hash-password -- "kata sandi baru"`.
2. Salin hasilnya ke `PORTAL_PASSWORD_SHA256` di `src/lib/access.ts`.
3. Jalankan `npm run check`, lalu build dan deploy ulang.

Akses tidak disimpan: kata sandi diminta lagi setiap kali halaman dibuka atau dimuat
ulang.

> Perlindungan kata sandi berjalan di sisi browser dan berfungsi sebagai pembatas akses
> visual, bukan autentikasi server. Isi handbook lengkap tetap ikut dalam berkas build.

## Deployment

Jalankan `npm run build`, lalu unggah **isi folder `dist`** ke direktori `/manualbook/`
pada server. Jangan unggah `index.html` dari root proyek karena file tersebut hanya
digunakan oleh development server dan masih mengarah ke `/src/main.tsx`.

Pratinjau tautan di WhatsApp, Facebook, X, dan LinkedIn memakai `og-image.jpg` pada
alamat live di atas. Bila alamat portal berubah, sesuaikan tag `og:`, `twitter:`, dan
`canonical` di `index.html`.
