export async function up(Schema) {
  return [
    Schema.create('departments', (t) => {
      t.id();
      t.bigInteger('organization_id').unsigned().notNullable();
      t.string('name', 120).notNullable();
      t.string('slug', 140).notNullable();
      t.string('description', 500).nullable();
      t.boolean('is_active').notNullable().default(true);
      t.timestamps();
      t.unique(['organization_id', 'slug']);
      t.foreign('organization_id').references('id').on('organizations').onDelete('CASCADE').onUpdate('CASCADE');
    }),
    Schema.create('organization_member_departments', (t) => {
      t.bigInteger('organization_id').unsigned().notNullable();
      t.bigInteger('user_id').unsigned().notNullable();
      t.bigInteger('department_id').unsigned().notNullable();
      t.timestamps();
      t.primary(['organization_id', 'user_id', 'department_id']);
      t.foreign(['organization_id', 'user_id']).references(['organization_id', 'user_id']).on('organization_members').onDelete('CASCADE').onUpdate('CASCADE');
      t.foreign('department_id').references('id').on('departments').onDelete('CASCADE').onUpdate('CASCADE');
    }),
    Schema.create('admin_departments', (t) => {
      t.bigInteger('user_id').unsigned().notNullable();
      t.bigInteger('department_id').unsigned().notNullable();
      t.timestamps();
      t.primary(['user_id', 'department_id']);
      t.foreign('user_id').references('id').on('users').onDelete('CASCADE').onUpdate('CASCADE');
      t.foreign('department_id').references('id').on('departments').onDelete('CASCADE').onUpdate('CASCADE');
    }),
  ];
}

export async function down(Schema) {
  return [
    Schema.drop('admin_departments'),
    Schema.drop('organization_member_departments'),
    Schema.drop('departments'),
  ];
}
