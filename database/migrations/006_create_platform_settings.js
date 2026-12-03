export async function up(Schema){return Schema.create('platform_settings',t=>{t.id();t.string('setting_key',120).notNullable().unique();t.json('setting_value').nullable();t.timestamps();});}
export async function down(Schema){return Schema.drop('platform_settings');}
