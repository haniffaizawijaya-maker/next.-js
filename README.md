# DevVault — Next.js Full-Stack Digital Asset Hub

![Next.js Showcase Banner](./public/showcase-banner.jpg)

Aplikasi full-stack **Next.js 16 (App Router)** untuk katalog, manajemen, dan distribusi aset digital developer (Starter Kit, UI Kit, Template, dan Backend Boilerplate).

## Fitur Utama
- **Katalog Publik & Pencarian Real-Time**: Filter berdasarkan kategori dan kata kunci, lengkap dengan modal detail dan pratinjau file.
- **Autentikasi Full-Stack**: Registrasi, Login, dan Logout menggunakan `scrypt` password hashing serta signed HTTP-only cookie (`HMAC-SHA256`).
- **Dashboard Creator (CRUD)**: Tambah, edit, dan hapus aset digital langsung dari dashboard terproteksi.
- **Unduhan Nyata & Pelacakan Statistik**: Endpoint `/api/assets/[id]/download` mengirimkan file unduhan secara langsung sekaligus menambah counter `downloads_count` di SQLite.
- **Zero External Setup**: Menggunakan SQLite (`node:sqlite`) dengan data awal (*seed*) otomatis dan akun demo.

## Tech Stack
- **Framework**: Next.js 16 (App Router, Server Components, Route Handlers)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + Lucide Icons
- **Database**: SQLite (`node:sqlite`)

## Cara Menjalankan di Lokal
```bash
npm install
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.

### Akun Demo
- **Email**: `demo@devvault.id`
- **Password**: `demo1234`
(Atau gunakan tombol **Login Cepat Akun Demo** pada halaman `/login`).
