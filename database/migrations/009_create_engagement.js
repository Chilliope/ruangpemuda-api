export async function up(Schema) {
  return [
    Schema.create('comments', (t) => {
      t.id();
      t.bigInteger('user_id').unsigned().notNullable();
      t.string('content_type', 30).notNullable();
      t.bigInteger('content_id').unsigned().notNullable();
      t.bigInteger('parent_id').unsigned().nullable();
      t.text('body').notNullable();
      t.string('status', 20).notNullable().default('visible');
      t.timestamps();
      t.foreign('user_id').references('id').on('users').onDelete('CASCADE').onUpdate('CASCADE');
      t.foreign('parent_id').references('id').on('comments').onDelete('CASCADE').onUpdate('CASCADE');
      t.index(['content_type', 'content_id', 'status']);
    }),
    Schema.create('likes', (t) => {
      t.id();
      t.bigInteger('user_id').unsigned().notNullable();
      t.string('content_type', 30).notNullable();
      t.bigInteger('content_id').unsigned().notNullable();
      t.timestamps();
      t.unique(['user_id', 'content_type', 'content_id']);
      t.index(['content_type', 'content_id']);
      t.foreign('user_id').references('id').on('users').onDelete('CASCADE').onUpdate('CASCADE');
    }),
    Schema.create('shares', (t) => {
      t.id();
      t.bigInteger('user_id').unsigned().nullable();
      t.string('content_type', 30).notNullable();
      t.bigInteger('content_id').unsigned().notNullable();
      t.string('platform', 30).nullable();
      t.timestamp('shared_at').notNullable().defaultTo(Schema.raw('CURRENT_TIMESTAMP'));
      t.foreign('user_id').references('id').on('users').onDelete('SET NULL').onUpdate('CASCADE');
      t.index(['content_type', 'content_id']);
    }),
  ];
}

export async function down(Schema) {
  return [Schema.drop('shares'), Schema.drop('likes'), Schema.drop('comments')];
}
