export async function up() {
  return [
    `ALTER TABLE articles
      ADD COLUMN department_id BIGINT UNSIGNED NULL,
      ADD CONSTRAINT articles_department_id_foreign
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON DELETE SET NULL ON UPDATE CASCADE`,
    `ALTER TABLE events
      ADD COLUMN department_id BIGINT UNSIGNED NULL,
      ADD CONSTRAINT events_department_id_foreign
        FOREIGN KEY (department_id) REFERENCES departments(id)
        ON DELETE SET NULL ON UPDATE CASCADE`,
  ];
}

export async function down() {
  return [
    'ALTER TABLE events DROP FOREIGN KEY events_department_id_foreign, DROP COLUMN department_id',
    'ALTER TABLE articles DROP FOREIGN KEY articles_department_id_foreign, DROP COLUMN department_id',
  ];
}
