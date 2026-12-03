export async function up() {
  return [
    `ALTER TABLE media
      ADD COLUMN provider VARCHAR(80) NULL AFTER file_url,
      ADD COLUMN media_type VARCHAR(30) NOT NULL DEFAULT 'document' AFTER provider,
      ADD COLUMN embed_url VARCHAR(1000) NULL AFTER media_type,
      ADD COLUMN department_id BIGINT UNSIGNED NOT NULL AFTER organization_id,
      ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'published' AFTER embed_url,
      ADD CONSTRAINT media_department_fk FOREIGN KEY (department_id)
        REFERENCES departments(id) ON DELETE SET NULL ON UPDATE CASCADE,
      ADD INDEX media_type_created_index (media_type, status, created_at)`,
  ];
}

export async function down() {
  return [
    `ALTER TABLE media
      DROP FOREIGN KEY media_department_fk,
      DROP INDEX media_type_created_index,
      DROP COLUMN status,
      DROP COLUMN department_id,
      DROP COLUMN embed_url,
      DROP COLUMN media_type,
      DROP COLUMN provider`,
  ];
}
