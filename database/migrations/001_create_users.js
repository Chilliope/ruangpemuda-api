export async function up(Schema){return Schema.create('users',t=>{t.id();t.string('name',120).notNullable();t.string('email',191).notNullable().unique();t.string('password_hash',255).notNullable();t.string('platform_role',30).notNullable().default('user');t.string('status',20).notNullable().default('active');t.timestamps();});}
export async function down(Schema){return Schema.drop('users');}
