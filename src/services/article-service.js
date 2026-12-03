import { DB } from 'schemakit';
import { ApiError } from '../utils/api-error.js';
import slugify from 'slugify';

export async function submitArticle({ organizationId, userId, title, excerpt, content, categoryId, coverImageUrl }) {
  const organization = await DB.table('organizations').where('id', organizationId).first();
  if (!organization || organization.status !== 'verified') {
    throw new ApiError(404, 'Verified organization was not found.');
  }
  const membership = await DB.table('organization_members')
    .where('organization_id', organizationId).where('user_id', userId).first();
  if (!membership || membership.status !== 'active') {
    throw new ApiError(403, 'Active organization membership is required.');
  }
  const slugBase = slugify(String(title), { lower: true, strict: true });
  const slug = `${slugBase}-${Date.now().toString(36)}`;
  const result = await DB.table('articles').insert({
    organization_id: organizationId,
    author_id: userId,
    category_id: categoryId ? Number(categoryId) : null,
    title: String(title).trim(),
    slug,
    excerpt: excerpt?.trim() || null,
    content: String(content),
    cover_image_url: coverImageUrl || null,
    status: 'pending_review',
  });
  return DB.table('articles').where('id', result.insertId).first();
}

export async function reviewArticle({ articleId, reviewerId, decision, note }) {
  const article = await DB.table('articles').where('id', articleId).first();
  if (!article) throw new ApiError(404, 'Article not found.');
  if (article.status !== 'pending_review') {
    throw new ApiError(409, 'Only articles awaiting review can be moderated.');
  }
  const now = new Date();
  const update = {
    status: decision === 'publish' ? 'published' : 'rejected',
    review_note: note?.trim() || null,
    reviewed_by: reviewerId,
    reviewed_at: now,
    published_at: decision === 'publish' ? now : null,
  };
  await DB.table('articles').where('id', articleId).update(update);
  return DB.table('articles').where('id', articleId).first();
}
