# Ruang Pemuda API

REST API untuk portal media kolaboratif Rembuk Pemuda dan komunitas/organisasi pemuda.

## Stack
- Node.js 20+ (ES Modules), Express 5, MySQL
- SchemaKit untuk model dan migration
- Google OAuth 2.0 + Passport
- Persistent server-side sessions di MySQL, cookie HttpOnly

## Setup
1. Buat database MySQL bernama `ruang_pemuda` dengan charset utf8mb4.
2. Salin `.env.example` menjadi `.env`.
3. Isi konfigurasi database, Google OAuth, dan session secret.
4. Daftarkan Authorized redirect URI di Google Cloud Console sesuai `GOOGLE_CALLBACK_URL`.
5. Jalankan `npm install`.
6. Jalankan `npm run migrate`.
7. Jalankan `npm run dev`.

## Google OAuth & session cookie
Login hanya melalui Google:
- `GET /api/v1/auth/google` memulai OAuth.
- `GET /api/v1/auth/google/callback` memvalidasi identitas Google dan membuat session.
- `GET /api/v1/auth/me` mengembalikan akun aktif.
- `POST /api/v1/auth/logout` mencabut session dan menghapus cookie.

Cookie bernama `rp.sid` (dapat diubah melalui env) memakai HttpOnly, rolling expiration, dan masa berlaku default 30 hari. Session disimpan di tabel MySQL `sessions` yang dibuat otomatis oleh express-mysql-session. Browser harus mengirim request dengan `credentials: 'include'`.

Jika frontend dan API berada di site berbeda, atur `SESSION_COOKIE_SAME_SITE=none` dan `SESSION_COOKIE_SECURE=true`, gunakan HTTPS, dan pastikan `APP_CORS_ORIGIN` berisi origin frontend yang tepat. Untuk localhost, gunakan `lax` dan `secure=false`.

### Bootstrap Super Admin
Isi `BOOTSTRAP_SUPER_ADMIN_EMAIL` dengan email Google yang akan menjadi Super Admin pertama. Hanya akun Google dengan email terverifikasi yang sama yang otomatis memperoleh role `super_admin`. Akun lain selalu mulai sebagai `user`. Jangan pernah menerima role dari payload frontend.

## Endpoint yang tersedia
Semua endpoint menggunakan prefix `/api/v1`.

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | /health | Publik |
| GET | /auth/google | Publik, mulai OAuth |
| GET | /auth/google/callback | Callback Google |
| GET | /auth/me | Session aktif |
| POST | /auth/logout | Session aktif / logout |
| GET | /articles | Publik |
| GET | /articles/:slug | Publik |
| GET | /categories | Publik |
| GET | /organizations | Publik |
| GET | /organizations/:slug | Publik |
| GET | /events | Publik |
| PATCH | /admin/organizations/:id/verify | Super Admin |
| PATCH | /admin/organizations/:id/reject | Super Admin |

## Catatan implementasi
- Endpoint registrasi email/password dan login password dihapus dari route publik; Google OAuth menjadi satu-satunya metode login.
- Role platform dan status keanggotaan organisasi tetap konsep terpisah.
- Dashboard frontend sudah memiliki kerangka modul publikasi, agenda, galeri, dokumen, komentar, anggota/bidang, dan administrator. Endpoint CRUD/moderasi/unggah serta migration domain tersebut masih tahap berikutnya.
- Seeder awal tersedia untuk kategori dan tag dan bersifat idempotent.
- Uji migration pada database development sebelum menjalankan di production.
