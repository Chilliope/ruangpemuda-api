export async function up(Schema) {
  return [
    Schema.create('organizations', table => {
      table.id();
      table.string('name', 180).notNullable();
      table.string('slug', 220).notNullable().unique();
      table.text('description').nullable();
      table.string('type', 30).notNullable().default('community');
      table.string('logo_url', 500).nullable();
      table.string('website_url', 500).nullable();
      table.string('email', 191).nullable();
      table.string('phone', 30).nullable();
      table.string('status', 20).notNullable().default('pending');
      table.bigInteger('created_by').unsigned().notNullable();
      table.foreign('created_by').references('id').on('users').onDelete('RESTRICT').onUpdate('CASCADE');
      table.timestamps();
    }),
    Schema.create('organization_members', table => {
      table.id();
      table.bigInteger('organization_id').unsigned().notNullable();
      table.bigInteger('user_id').unsigned().notNullable();
      table.string('role', 30).notNullable().default('contributor');
      table.string('status', 20).notNullable().default('pending');
      table.timestamps();
      table.foreign('organization_id').references('id').on('organizations').onDelete('CASCADE').onUpdate('CASCADE');
      table.foreign('user_id').references('id').on('users').onDelete('CASCADE').onUpdate('CASCADE');
      table.unique(['organization_id', 'user_id']);
    }),
  ];
}
export async function down(Schema) {
  return [Schema.drop('organization_members'), Schema.drop('organizations')];
}
