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

Cookie bernama `rp.sid` (dapat diubah melalui env) memakai HttpOnly, rolling expiration, dan masa berlaku default 30 hari. Request mutasi browser juga memeriksa header Origin terhadap `APP_CORS_ORIGIN`. Session disimpan di tabel MySQL `sessions` yang dibuat otomatis oleh express-mysql-session. Browser harus mengirim request dengan `credentials: 'include'`.

Untuk production, paling stabil tempatkan frontend dan API pada satu site yang sama, misalnya `rembukpemuda.id` dan `api.rembukpemuda.id`; gunakan HTTPS, `SESSION_COOKIE_SECURE=true`, dan bila diperlukan `SESSION_COOKIE_DOMAIN=.rembukpemuda.id`. Jika frontend dan API benar-benar berada di site berbeda, atur `SESSION_COOKIE_SAME_SITE=none` dan `SESSION_COOKIE_SECURE=true`, tetapi browser dengan pembatasan third-party cookies dapat membatasi sesi lintas-site. Untuk localhost, gunakan `lax` dan `secure=false`.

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

## Endpoint tambahan

| Method | Endpoint | Akses |
| --- | --- | --- |
| GET | /comments/:type/:id | Publik |
| POST | /comments/:type/:id | Login Google |
| POST | /engagement/:type/:id/like | Login Google |
| POST | /engagement/:type/:id/share | Login Google |
| GET | /admin/departments?organization_id=ID | Super Admin |
| POST | /admin/departments | Super Admin |
| GET | /admin/users | Super Admin |
| PATCH | /admin/users/:id/role | Super Admin |
| GET | /admin/members?organization_id=ID | Super Admin |
| PATCH | /admin/members/:userId/departments | Super Admin |
| GET | /admin/comments | Super Admin |
| PATCH | /admin/comments/:id/moderate | Super Admin |
| GET | /admin/media/departments | Admin / Super Admin |
| GET | /admin/media?type=image\|document | Admin / Super Admin |
| POST | /admin/media | Admin / Super Admin |
| DELETE | /admin/media/:id | Admin / Super Admin |
| GET | /media?type=image\|document | Publik |

Content type untuk interaksi saat ini: `article`, `event`, `gallery_album`, dan `document`.

## Database foundation

Migration tambahan menyiapkan:
- Identitas Google dan avatar pada akun pengguna.
- Bidang organisasi, penugasan bidang untuk anggota, dan penugasan bidang untuk admin.
- Komentar bertingkat, likes unik per pengguna/konten, serta pencatatan share.
- Album galeri, item galeri, dan dokumen yang merujuk ke metadata media.
- Metadata tautan eksternal pada media: provider, jenis media, URL preview/embed, bidang, dan status publikasi.
- Kolom bidang pada artikel dan agenda untuk menampilkan label bidang pengunggah.

Seeder `npm run seed` aman dijalankan berulang kali untuk kategori dan tag. Setelah akun Super Admin pertama berhasil login, jalankan seeder lagi untuk membuat organisasi resmi Rembuk Pemuda dengan status verified.

## Catatan implementasi
- Endpoint registrasi email/password dan login password dihapus dari route publik; Google OAuth menjadi satu-satunya metode login.
- Endpoint komentar, like, dan pencatatan share tersedia untuk pengguna yang sudah login; daftar komentar publik dapat dibaca tanpa login.
- Super Admin dapat membuat bidang, memberi role admin kepada akun Google yang sudah terdaftar, menetapkan bidang admin, serta menetapkan bidang anggota aktif.
- Role platform dan status keanggotaan organisasi tetap konsep terpisah.
- Dashboard frontend menyediakan pustaka tautan eksternal untuk galeri dan dokumen. File tidak diunggah ke server; API menyimpan URL, provider, dan metadata. Preview mendukung gambar langsung, PDF langsung, Google Drive, serta Google Docs/Sheets/Slides selama izin embed sumber mengizinkan. Portal publik mengambil media berstatus published dari organisasi terverifikasi.
- Seeder awal tersedia untuk kategori dan tag dan bersifat idempotent.
- Uji migration pada database development sebelum menjalankan di production.
