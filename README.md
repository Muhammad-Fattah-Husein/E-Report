# E-Report IDN

Website statis untuk platform pengaduan digital sekolah. Dibangun dengan HTML, Bootstrap 5, Font Awesome, AOS, dan JavaScript murni (tanpa framework/backend).

## Halaman

| File | Isi |
| --- | --- |
| `index.html` | Beranda: hero, tentang kami, layanan, cara kerja, laporan terbaru, FAQ, CTA |
| `reports.html` | Daftar laporan: pencarian, filter kategori, urutan, paginasi, dan formulir laporan |
| `guide.html` | Panduan pengguna dan kebijakan |
| `tentang-kami.html` | Profil dan latar belakang E-Report IDN |
| `meja-rusak.html`, `kursi-rusak.html`, `papan-tulis-rusak.html` | Detail laporan beserta komentar |

## Penyempurnaan yang ditambahkan

- **Desain sistem bersama** (`assets/style.css`): variasi warna via CSS variables, navbar sticky dengan efek blur, kartu dengan hover, badge status, timeline status, tombol melayang, toast, dan penyesuaian responsif.
- **Mode terang/gelap**: tema terang digunakan secara default; tombol bulan/matahari di kanan bawah untuk mengganti tema, dan pilihan tersimpan di `localStorage`.
- **Interaksi nyata** (`assets/app.js`):
  - Pencarian di navbar mengarah ke halaman laporan dengan kata kunci (`?q=`).
  - Pencarian, filter kategori, urutan (terbaru/terlama/terpopuler), paginasi, dan notifikasi "tidak ada hasil" berfungsi penuh.
  - Form **Lapor!** membuat kartu laporan baru, menyimpan laporan (termasuk foto kecil) di `localStorage`, serta menampilkan detail melalui modal.
  - Form komentar pada halaman detail menyimpan dan menampilkan komentar per laporan.
  - Status laporan ditampilkan dalam bentuk timeline pada halaman detail.
  - Tautan "Lihat Selengkapnya" di sidebar sekarang mengarah ke halaman yang sesuai.
  - Tombol "kembali ke atas" dan penanda menu aktif saat menggulir.
- **Aksesibilitas & kerapian**: `lang="id"`, meta description, teks alternatif gambar, label formulir yang terhubung, ID FAQ yang unik, `aria-live` untuk jumlah hasil, skip-link keyboard, serta pengaman saat CDN tidak termuat.

## Catatan penyimpanan

Laporan dan komentar yang dibuat pengguna disimpan **hanya di browser perangkat tersebut** (`localStorage`). Data tidak dikirim ke server. Foto lebih besar dari 180 KB otomatis diganti gambar default agar penyimpanan tidak penuh. Bersihkan data situs di browser untuk menghapus laporan uji coba.
