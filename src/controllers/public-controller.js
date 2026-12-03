import { DB, Database } from 'schemakit';
import { ApiError } from '../utils/api-error.js';

export async function listArticles(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const perPage = Math.min(50, Math.max(1, Number.parseInt(req.query.per_page, 10) || 12));
  const query = DB.table('articles')
    .join('organizations', 'articles.organization_id', '=', 'organizations.id')
    .join('users', 'articles.author_id', '=', 'users.id')
    .leftJoin('departments', 'articles.department_id', '=', 'departments.id')
    .select(
      'articles.id', 'articles.title', 'articles.slug', 'articles.excerpt',
      'articles.cover_image_url', 'articles.published_at',
      'organizations.name as organization_name', 'organizations.slug as organization_slug',
      'users.name as author_name', 'users.avatar_url as author_avatar_url', 'users.bio as author_bio',
      'departments.name as author_department',
    )
    .where('articles.status', 'published')
    .where('organizations.status', 'verified')
    .orderBy('articles.published_at', 'DESC');
  if (req.query.category) query.where('articles.category_id', Number(req.query.category));
  if (req.query.organization) query.where('organizations.slug', String(req.query.organization));
  if (req.query.q) query.whereLike('articles.title', `%${String(req.query.q).slice(0, 100)}%`);
  res.json({ success: true, data: await query.paginate(perPage, page) });
}

export async function showArticle(req, res) {
  const row = await DB.table('articles')
    .join('organizations', 'articles.organization_id', '=', 'organizations.id')
    .join('users', 'articles.author_id', '=', 'users.id')
    .leftJoin('departments', 'articles.department_id', '=', 'departments.id')
    .select(
      'articles.id', 'articles.title', 'articles.slug', 'articles.excerpt',
      'articles.content', 'articles.cover_image_url', 'articles.published_at',
      'organizations.name as organization_name', 'organizations.slug as organization_slug',
      'users.id as author_id', 'users.name as author_name',
      'users.avatar_url as author_avatar_url', 'users.bio as author_bio', 'departments.name as author_department',
    )
    .where('articles.slug', req.params.slug)
    .where('articles.status', 'published')
    .where('organizations.status', 'verified')
    .first();
  if (!row) throw new ApiError(404, 'Article not found.');
  res.json({ success: true, data: row });
}

export async function listCategories(req, res) {
  const data = await DB.table('categories').select('id', 'name', 'slug', 'description')
    .where('is_active', 1).orderBy('name').get();
  res.json({ success: true, data });
}

export async function listOrganizations(req, res) {
  const data = await DB.table('organizations').select('id', 'name', 'slug', 'description', 'type', 'logo_url', 'website_url')
    .where('status', 'verified').orderBy('name').get();
  res.json({ success: true, data });
}

export async function showOrganization(req, res) {
  const data = await DB.table('organizations').select('id', 'name', 'slug', 'description', 'type', 'logo_url', 'website_url', 'created_at')
    .where('slug', req.params.slug).where('status', 'verified').first();
  if (!data) throw new ApiError(404, 'Organization not found.');
  res.json({ success: true, data });
}

export async function listEvents(req, res) {
  const data = await DB.table('events')
    .join('organizations', 'events.organization_id', '=', 'organizations.id')
    .join('users', 'events.created_by', '=', 'users.id')
    .leftJoin('departments', 'events.department_id', '=', 'departments.id')
    .select(
      'events.id', 'events.title', 'events.slug', 'events.description',
      'events.location', 'events.starts_at', 'events.ends_at',
      'organizations.name as organization_name', 'organizations.slug as organization_slug',
      'users.id as author_id', 'users.name as author_name',
      'users.avatar_url as author_avatar_url', 'departments.name as author_department',
    )
    .where('events.status', 'published')
    .where('organizations.status', 'verified')
    .where('events.starts_at', '>=', new Date())
    .orderBy('events.starts_at', 'ASC').limit(100).get();
  res.json({ success: true, data });
}

export async function showPublicProfile(req, res) {
  const userId = Number(req.params.id);
  if (!Number.isSafeInteger(userId) || userId < 1) throw new ApiError(404, 'Profile not found.');
  const users = await Database.query(
    "SELECT id, name, avatar_url, bio, created_at FROM users WHERE id = ? AND status = 'active' LIMIT 1",
    [userId],
  );
  if (!users[0]) throw new ApiError(404, 'Profile not found.');
  const departments = await Database.query(
    "SELECT DISTINCT o.name AS organization_name, d.name AS department_name FROM organization_members om JOIN organizations o ON o.id = om.organization_id JOIN organization_member_departments md ON md.organization_id = om.organization_id AND md.user_id = om.user_id JOIN departments d ON d.id = md.department_id WHERE om.user_id = ? AND om.status = 'active' AND o.status = 'verified' AND d.is_active = 1 ORDER BY o.name, d.name",
    [userId],
  );
  const articles = await Database.query(
    "SELECT id, title, slug, excerpt, cover_image_url, published_at FROM articles WHERE author_id = ? AND status = 'published' ORDER BY published_at DESC LIMIT 12",
    [userId],
  );
  res.json({ success: true, data: { user: users[0], departments, articles } });
}
