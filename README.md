# Ruang Pemuda API

REST API untuk portal media kolaboratif Gerakan Kreatif, Rembuk Pemuda, serta komunitas dan organisasi pemuda lainnya.

## Stack
- Node.js 20+ (ES Modules)
- Express 5
- MySQL
- SchemaKit untuk schema builder dan migration
- JWT dan bcryptjs untuk autentikasi

## Model organisasi
Organisasi memiliki profil dan anggota sendiri. Role keanggotaan: owner, admin, editor, contributor. Role platform terpisah: super_admin, editor, user.

Organisasi yang diajukan berstatus pending sampai diverifikasi super admin. Artikel yang dikirim kontributor masuk pending_review dan hanya dapat diterbitkan oleh editor platform atau super admin.

## Setup
1. Buat database MySQL bernama ruang_pemuda dengan charset utf8mb4.
2. Salin .env.example menjadi .env.
3. Isi kredensial database dan ganti JWT_SECRET dengan secret acak yang kuat.
4. Jalankan npm install.
5. Jalankan npm run migrate.
6. Jalankan npm run dev.

SchemaKit membaca konfigurasi dari schemakit.config.js. Migration berada di database/migrations dan menggunakan export up(Schema) serta down(Schema). Setiap migration mengembalikan satu SQL string atau array SQL string.

## Endpoint

Semua endpoint menggunakan prefix /api/v1.

| Method | Endpoint | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | /health | Publik | Health check |
| POST | /auth/register | Publik | Registrasi akun |
| POST | /auth/login | Publik | Login dan JWT |
| GET | /auth/me | Login | Profil akun aktif |
| GET | /articles | Publik | Daftar artikel terbit |
| GET | /articles/:slug | Publik | Detail artikel |
| GET | /categories | Publik | Daftar kategori |
| GET | /organizations | Publik | Organisasi terverifikasi |
| GET | /organizations/:slug | Publik | Profil organisasi |
| GET | /events | Publik | Agenda terbit mendatang |
| GET | /organizations/mine | Login | Organisasi yang diikuti |
| POST | /organizations | Login | Ajukan organisasi |
| POST | /organizations/:id/join | Login | Ajukan keanggotaan |
| POST | /organizations/:organizationId/articles | Anggota aktif | Kirim artikel untuk review |
| PATCH | /admin/organizations/:id/verify | Super admin | Verifikasi organisasi |
| PATCH | /admin/organizations/:id/reject | Super admin | Tolak organisasi |
| PATCH | /editor/articles/:id/publish | Editor / super admin | Terbitkan artikel |
| PATCH | /editor/articles/:id/reject | Editor / super admin | Tolak artikel |

Authenticated endpoints require header: Authorization: Bearer TOKEN.

## Bootstrap super admin
Setelah akun pertama terdaftar, promote akun tersebut secara manual melalui database oleh operator tepercaya:

    UPDATE users SET platform_role = 'super_admin' WHERE email = 'admin@example.com';

Ganti email dengan akun admin yang benar. Jangan expose kredensial database ke frontend.

## Development notes
- SchemaKit saat ini menargetkan MySQL.
- Jalankan migration pada database development terlebih dahulu.
- Rollback SchemaKit berjalan per batch migration terakhir.
- Jangan mengedit atau menghapus migration yang sudah diterapkan di environment bersama.
- Belum termasuk upload file, komentar, newsletter, analitik, automated test suite, rate limiting, dan audit log. Hardening tambahan diperlukan sebelum production.
