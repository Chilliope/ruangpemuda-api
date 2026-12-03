export async function up() {
  return [
    `CREATE TABLE departments (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, organization_id BIGINT UNSIGNED NOT NULL, name VARCHAR(120) NOT NULL, slug VARCHAR(140) NOT NULL, description VARCHAR(500) NULL, is_active TINYINT(1) NOT NULL DEFAULT 1, created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, UNIQUE KEY departments_org_slug_unique (organization_id, slug), CONSTRAINT departments_organization_fk FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE ON UPDATE CASCADE)`,
    `CREATE TABLE organization_member_departments (organization_id BIGINT UNSIGNED NOT NULL, user_id BIGINT UNSIGNED NOT NULL, department_id BIGINT UNSIGNED NOT NULL, created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, PRIMARY KEY (organization_id, user_id, department_id), CONSTRAINT member_departments_membership_fk FOREIGN KEY (organization_id, user_id) REFERENCES organization_members(organization_id, user_id) ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT member_departments_department_fk FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE ON UPDATE CASCADE)`,
    `CREATE TABLE admin_departments (user_id BIGINT UNSIGNED NOT NULL, department_id BIGINT UNSIGNED NOT NULL, created_at TIMESTAMP NULL, updated_at TIMESTAMP NULL, PRIMARY KEY (user_id, department_id), CONSTRAINT admin_departments_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE, CONSTRAINT admin_departments_department_fk FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE ON UPDATE CASCADE)`,
  ];
}
export async function down() {
  return ['DROP TABLE IF EXISTS admin_departments', 'DROP TABLE IF EXISTS organization_member_departments', 'DROP TABLE IF EXISTS departments'];
}
