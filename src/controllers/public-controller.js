import { DB } from 'schemakit';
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
      'users.name as author_name', 'users.avatar_url as author_avatar_url',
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
      'users.avatar_url as author_avatar_url', 'departments.name as author_department',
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
