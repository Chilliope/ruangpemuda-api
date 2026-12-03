import { connectDatabase, closeDatabase } from '../../src/config/database.js';
import { Database } from 'schemakit';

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
    console.log('Seed complete: categories and tags are ready.');
  } finally {
    await closeDatabase();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
