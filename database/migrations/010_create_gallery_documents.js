export async function up(Schema) {
  return [
    Schema.create('gallery_albums', (t) => {
      t.id();
      t.bigInteger('organization_id').unsigned().notNullable();
      t.bigInteger('created_by').unsigned().notNullable();
      t.string('title', 180).notNullable();
      t.string('slug', 200).notNullable();
      t.text('description').nullable();
      t.string('cover_image_url', 500).nullable();
      t.string('status', 20).notNullable().default('draft');
      t.timestamp('published_at').nullable();
      t.timestamps();
      t.unique(['organization_id', 'slug']);
      t.foreign('organization_id').references('id').on('organizations').onDelete('CASCADE').onUpdate('CASCADE');
      t.foreign('created_by').references('id').on('users').onDelete('RESTRICT').onUpdate('CASCADE');
    }),
    Schema.create('gallery_items', (t) => {
      t.id();
      t.bigInteger('album_id').unsigned().notNullable();
      t.bigInteger('media_id').unsigned().notNullable();
      t.string('caption', 500).nullable();
      t.integer('sort_order').notNullable().default(0);
      t.timestamps();
      t.foreign('album_id').references('id').on('gallery_albums').onDelete('CASCADE').onUpdate('CASCADE');
      t.foreign('media_id').references('id').on('media').onDelete('CASCADE').onUpdate('CASCADE');
    }),
    Schema.create('documents', (t) => {
      t.id();
      t.bigInteger('organization_id').unsigned().notNullable();
      t.bigInteger('uploaded_by').unsigned().notNullable();
      t.bigInteger('media_id').unsigned().notNullable();
      t.string('title', 180).notNullable();
      t.text('description').nullable();
      t.string('visibility', 20).notNullable().default('public');
      t.string('status', 20).notNullable().default('published');
      t.timestamp('published_at').nullable();
      t.timestamps();
      t.foreign('organization_id').references('id').on('organizations').onDelete('CASCADE').onUpdate('CASCADE');
      t.foreign('uploaded_by').references('id').on('users').onDelete('RESTRICT').onUpdate('CASCADE');
      t.foreign('media_id').references('id').on('media').onDelete('CASCADE').onUpdate('CASCADE');
    }),
  ];
}

export async function down(Schema) {
  return [Schema.drop('documents'), Schema.drop('gallery_items'), Schema.drop('gallery_albums')];
}
