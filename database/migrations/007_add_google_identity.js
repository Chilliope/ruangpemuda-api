export async function up() {
  return `ALTER TABLE users
    ADD COLUMN google_sub VARCHAR(191) NULL,
    ADD COLUMN avatar_url VARCHAR(500) NULL,
    ADD COLUMN bio VARCHAR(500) NULL,
    ADD UNIQUE KEY users_google_sub_unique (google_sub)`;
}

export async function down() {
  return `ALTER TABLE users
    DROP INDEX users_google_sub_unique,
    DROP COLUMN bio,
    DROP COLUMN avatar_url,
    DROP COLUMN google_sub`;
}
