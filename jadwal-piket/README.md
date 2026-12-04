# Jadwal Piket

Aplikasi desktop Windows berbasis Electron untuk kalender piket bulanan.

## Fitur versi awal
- Kalender bulanan mengikuti tanggal komputer.
- Daftar petugas berurutan.
- Rotasi otomatis dan jumlah petugas per tanggal yang dapat diatur.
- Tanggal tertentu dapat ditandai kosong dan dilewati rotasi.
- Tambah nama dari daftar atau ketik manual.
- Edit/hapus nama dan pengaturan warna.
- Cetak kalender.
- Backup/restore JSON.
- Penyimpanan lokal offline.

## Menjalankan di komputer
Butuh Node.js 20 atau lebih baru.
1. Ekstrak repository.
2. Buka terminal pada folder project.
3. Jalankan `npm install`.
4. Jalankan `npm start`.

## Build EXE lewat GitHub
1. Buat repository GitHub bernama `Jadwal-Piket`.
2. Upload seluruh isi folder project (termasuk folder `.github`).
3. Pastikan branch utama bernama `main`.
4. Buka tab Actions dan jalankan workflow `Build Windows EXE` melalui `Run workflow`.
5. Setelah selesai, buka hasil workflow dan unduh artifact `Jadwal-Piket-Windows`.
6. Ekstrak ZIP artifact untuk mendapatkan installer `.exe`.

Setiap perubahan pada `src/`, `package.json`, atau workflow yang di-push ke branch `main` akan memicu build otomatis.

## Catatan rotasi
Pengisian otomatis dimulai dari nama pertama pada daftar untuk tanggal pertama bulan tersebut yang tidak ditandai kosong. Nama berjalan berurutan dan berulang dari awal daftar. Jumlah orang per tanggal mengikuti pengaturan `Petugas per tanggal`. Membuat ulang jadwal akan mengganti semua jadwal bulan yang sedang ditampilkan.
