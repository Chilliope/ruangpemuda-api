export async function up() {
  return [
    `CREATE TABLE comments (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, content_type VARCHAR(30) NOT NULL, content_id BIGINT UNSIGNED NOT NULL, parent_id BIGINT UNSIGNED NULL, body TEXT NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'visible', created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, CONSTRAINT comments_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT comments_parent_fk FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE ON UPDATE CASCADE, INDEX comments_content_status_index (content_type, content_id, status))`,
    `CREATE TABLE likes (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, content_type VARCHAR(30) NOT NULL, content_id BIGINT UNSIGNED NOT NULL, created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, UNIQUE KEY likes_user_content_unique (user_id, content_type, content_id), INDEX likes_content_index (content_type, content_id), CONSTRAINT likes_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE)`,
    `CREATE TABLE shares (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NULL, content_type VARCHAR(30) NOT NULL, content_id BIGINT UNSIGNED NOT NULL, platform VARCHAR(30) NULL, shared_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT shares_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE, INDEX shares_content_index (content_type, content_id))`,
  ];
}
export async function down() {
  return ['DROP TABLE IF EXISTS shares', 'DROP TABLE IF EXISTS likes', 'DROP TABLE IF EXISTS comments'];
}
