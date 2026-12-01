# ServisKu — Web Booking Servis Kendaraan

Prototype React + Vite berdasarkan PRD ServisKu v1.0.

## Menjalankan aplikasi

Pastikan Node.js 18+ sudah terpasang.

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite (biasanya http://localhost:5173).

Untuk build produksi:

```bash
npm run build
npm run preview
```

## Fitur yang tersedia
- Beranda, layanan unggulan, cara kerja, dan informasi bengkel.
- Wizard booking 4 langkah: layanan & oli, keluhan, jadwal, ringkasan.
- Validasi pilihan paket/oli, keluhan minimal 10 karakter, tanggal dan jam.
- Upload foto opsional dengan validasi format dan ukuran maksimal 5 MB.
- Slot jam tersedia/penuh/terpilih dengan label eksplisit.
- Nomor antrian otomatis A/B/C berdasarkan jam dan urutan per tanggal.
- Tiket dengan QR code, simpan sebagai TXT, dan cetak.
- Riwayat booking, filter status, pembatalan dengan konfirmasi.
- Draft wizard dan booking tersimpan di localStorage.

## Catatan prototype
- Data dan booking disimpan lokal di browser, tanpa backend atau akun multi-user.
- Kapasitas slot merupakan data simulasi deterministik untuk demonstrasi UI.
- Alamat dan kontak bengkel adalah konten contoh yang perlu diganti dengan data bengkel sebenarnya.
- Status awal booking adalah "Menunggu konfirmasi"; perubahan status operasional bengkel belum terhubung ke server.
- Foto dipilih dan nama file dicatat pada draft; file tidak diunggah ke server.
- Fitur simpan tiket mengunduh ringkasan TXT. Cetak tersedia melalui dialog print browser.

## Struktur
- `src/App.jsx`: halaman dan komponen UI.
- `src/lib.js`: data seed, validasi utilitas, penyimpanan, dan algoritma nomor antrian.
- `src/styles/tokens.css`: design tokens.
- `src/styles/app.css`: komponen, layout, dan responsif.
- `src/styles/print.css`: stylesheet cetak tiket.
