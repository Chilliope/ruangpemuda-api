import { connectDatabase, closeDatabase } from '../../src/config/database.js';
import { Database } from 'schemakit';
import { env } from '../../src/config/env.js';

const categories = [
  ['Gerakan', 'gerakan', 'Aksi, advokasi, dan inisiatif anak muda.'],
  ['Komunitas', 'komunitas', 'Cerita dan perkembangan komunitas pemuda.'],
  ['Pendidikan', 'pendidikan', 'Pembelajaran, literasi, dan pengembangan kapasitas.'],
  ['Kreativitas', 'kreativitas', 'Karya, budaya, teknologi, dan ide kreatif.'],
  ['Lingkungan', 'lingkungan', 'Inisiatif keberlanjutan dan kepedulian lingkungan.'],
];
const tags = [
  ['Kolaborasi', 'kolaborasi'],
  ['Kepemudaan', 'kepemudaan'],
  ['Inovasi', 'inovasi'],
  ['Sosial', 'sosial'],
  ['Kalimantan Selatan', 'kalimantan-selatan'],
];

async function seed() {
  await connectDatabase();
  try {
    for (const [name, slug, description] of categories) {
      await Database.execute(
        'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)',
        [name, slug, description],
      );
    }
    for (const [name, slug] of tags) {
      await Database.execute(
        'INSERT INTO tags (name, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name)',
        [name, slug],
      );
    }

    if (env.bootstrapSuperAdminEmail) {
      const admins = await Database.query(
        "SELECT id FROM users WHERE email = ? AND platform_role = 'super_admin' LIMIT 1",
        [env.bootstrapSuperAdminEmail],
      );
      if (admins[0]) {
        await Database.execute(
          "INSERT INTO organizations (name, slug, description, type, status, created_by) VALUES (?, 'rembuk-pemuda', ?, 'community', 'verified', ?) ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), status = 'verified'",
          ['Rembuk Pemuda', 'Organisasi resmi pengelola portal Rembuk Pemuda.', admins[0].id],
        );
        console.log('Seeded official Rembuk Pemuda organization.');
      } else {
        console.log('Official organization skipped: sign in once with the configured bootstrap Super Admin Google account, then run the seeder again.');
      }
    }

    console.log('Seed complete: categories and tags are ready.');
  } finally {
    await closeDatabase();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
