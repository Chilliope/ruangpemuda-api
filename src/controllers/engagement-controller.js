import { Database } from 'schemakit';
import { ApiError } from '../utils/api-error.js';

const contentTables = { article: 'articles', event: 'events', gallery_album: 'gallery_albums', document: 'documents' };
const allowedContentTypes = new Set(Object.keys(contentTables));
function validateTarget(type, id) {
  if (!allowedContentTypes.has(type)) throw new ApiError(422, 'Unsupported content type.');
  const contentId = Number(id);
  if (!Number.isSafeInteger(contentId) || contentId < 1) throw new ApiError(422, 'A valid content ID is required.');
  return contentId;
}

async function ensurePublishedTarget(type, contentId) {
  const table = contentTables[type];
  const rows = await Database.query(`SELECT id FROM ${table} WHERE id = ? AND status = 'published' LIMIT 1`, [contentId]);
  if (!rows[0]) throw new ApiError(404, 'Published content was not found.');
}

export async function listComments(req, res) {
  const contentId = validateTarget(req.params.type, req.params.id);
  await ensurePublishedTarget(req.params.type, contentId);
  const rows = await Database.query(
    "SELECT c.id, c.parent_id, c.body, c.created_at, u.id AS user_id, u.name AS user_name, u.avatar_url FROM comments c JOIN users u ON u.id = c.user_id WHERE c.content_type = ? AND c.content_id = ? AND c.status = 'visible' ORDER BY c.created_at ASC LIMIT 300",
    [req.params.type, contentId],
  );
  res.json({ success: true, data: rows });
}

export async function createComment(req, res) {
  const contentId = validateTarget(req.params.type, req.params.id);
  await ensurePublishedTarget(req.params.type, contentId);
  const body = String(req.body.body ?? '').trim();
  const parentId = req.body.parent_id ? Number(req.body.parent_id) : null;
  if (!body || body.length > 3000) throw new ApiError(422, 'Comment must contain 1–3000 characters.');
  if (parentId && !Number.isSafeInteger(parentId)) throw new ApiError(422, 'Invalid parent comment.');
  if (parentId) {
    const parent = await Database.query(
      "SELECT id FROM comments WHERE id = ? AND content_type = ? AND content_id = ? AND status = 'visible' LIMIT 1",
      [parentId, req.params.type, contentId],
    );
    if (!parent[0]) throw new ApiError(404, 'Parent comment was not found.');
  }
  const result = await Database.execute(
    "INSERT INTO comments (user_id, content_type, content_id, parent_id, body, status) VALUES (?, ?, ?, ?, ?, 'visible')",
    [req.user.id, req.params.type, contentId, parentId, body],
  );
  res.status(201).json({ success: true, data: { id: result.insertId, body, parent_id: parentId } });
}

export async function toggleLike(req, res) {
  const contentId = validateTarget(req.params.type, req.params.id);
  await ensurePublishedTarget(req.params.type, contentId);
  const existing = await Database.query(
    'SELECT id FROM likes WHERE user_id = ? AND content_type = ? AND content_id = ? LIMIT 1',
    [req.user.id, req.params.type, contentId],
  );
  if (existing[0]) {
    await Database.execute('DELETE FROM likes WHERE id = ?', [existing[0].id]);
    return res.json({ success: true, data: { liked: false } });
  }
  await Database.execute(
    'INSERT INTO likes (user_id, content_type, content_id) VALUES (?, ?, ?)',
    [req.user.id, req.params.type, contentId],
  );
  res.json({ success: true, data: { liked: true } });
}

export async function recordShare(req, res) {
  const contentId = validateTarget(req.params.type, req.params.id);
  await ensurePublishedTarget(req.params.type, contentId);
  const platform = String(req.body.platform ?? '').trim().slice(0, 30) || null;
  await Database.execute(
    'INSERT INTO shares (user_id, content_type, content_id, platform) VALUES (?, ?, ?, ?)',
    [req.user.id, req.params.type, contentId, platform],
  );
  res.status(201).json({ success: true, message: 'Share recorded.' });
}
