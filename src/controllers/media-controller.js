import { Database } from 'schemakit';
import { ApiError } from '../utils/api-error.js';

const allowedTypes = new Set(['image', 'document']);
const allowedSchemes = new Set(['https:', 'http:']);

function parseExternalUrl(value) {
  let url;
  try { url = new URL(String(value ?? '').trim()); } catch { throw new ApiError(422, 'Masukkan URL eksternal yang valid.'); }
  if (!allowedSchemes.has(url.protocol) || url.username || url.password) {
    throw new ApiError(422, 'URL harus menggunakan HTTP atau HTTPS dan tidak boleh berisi kredensial.');
  }
  return url;
}

function getProvider(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'drive.google.com' || host === 'docs.google.com') return 'Google Drive';
  if (host === 'imgur.com' || host === 'i.imgur.com') return 'Imgur';
  if (host === 'dropbox.com' || host.endsWith('.dropbox.com')) return 'Dropbox';
  if (host === 'onedrive.live.com' || host === '1drv.ms') return 'OneDrive';
  return host;
}

function getEmbedUrl(url, mediaType) {
  const host = url.hostname.toLowerCase();
  const path = url.pathname;
  if (host === 'drive.google.com') {
    const fileId = path.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1];
    if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  if (host === 'docs.google.com') {
    const match = path.match(/\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/);
    if (match) return `https://docs.google.com/${match[1]}/d/${match[2]}/preview`;
  }
  if (mediaType === 'document' && /\.pdf$/i.test(path)) return url.toString();
  return null;
}

async function getAdminScope(user) {
  if (user.platformRole === 'super_admin') return null;
  const rows = await Database.query('SELECT department_id FROM admin_departments WHERE user_id = ?', [user.id]);
  const ids = rows.map((row) => Number(row.department_id));
  if (!ids.length) throw new ApiError(403, 'Akun admin belum memiliki penugasan bidang.');
  return ids;
}


export async function listMediaDepartments(req, res) {
  const rows = req.user.platformRole === 'super_admin'
    ? await Database.query('SELECT id, name, organization_id FROM departments WHERE is_active = 1 ORDER BY name')
    : await Database.query('SELECT d.id, d.name, d.organization_id FROM admin_departments ad JOIN departments d ON d.id = ad.department_id WHERE ad.user_id = ? AND d.is_active = 1 ORDER BY d.name', [req.user.id]);
  res.json({ success: true, data: rows });
}

export async function listExternalMedia(req, res) {
  const type = req.query.type ? String(req.query.type) : '';
  if (type && !allowedTypes.has(type)) throw new ApiError(422, 'Jenis media tidak valid.');
  const scope = await getAdminScope(req.user);
  const conditions = [];
  const params = [];
  if (type) { conditions.push('m.media_type = ?'); params.push(type); }
  if (scope) {
    conditions.push(`(m.department_id IN (${scope.map(() => '?').join(',')}) OR (m.department_id IS NULL AND m.uploaded_by = ?))`);
    params.push(...scope, req.user.id);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await Database.query(
    `SELECT m.id, m.organization_id, m.department_id, m.uploaded_by, m.file_name, m.file_url, m.provider, m.media_type, m.embed_url, m.mime_type, m.file_size, m.alt_text, m.created_at, u.name AS uploader_name, d.name AS department_name FROM media m JOIN users u ON u.id = m.uploaded_by LEFT JOIN departments d ON d.id = m.department_id ${where} ORDER BY m.created_at DESC LIMIT 200`,
    params,
  );
  res.json({ success: true, data: rows });
}

export async function createExternalMedia(req, res) {
  const fileName = String(req.body.file_name ?? '').trim();
  const mediaType = String(req.body.media_type ?? '').trim();
  const altText = String(req.body.alt_text ?? '').trim();
  const mimeType = String(req.body.mime_type ?? '').trim();
  const url = parseExternalUrl(req.body.file_url);
  if (!fileName || fileName.length > 255) throw new ApiError(422, 'Nama media wajib diisi (maksimal 255 karakter).');
  if (!allowedTypes.has(mediaType)) throw new ApiError(422, 'Jenis media harus image atau document.');
  if (altText.length > 255 || mimeType.length > 120 || url.toString().length > 700) throw new ApiError(422, 'Metadata media terlalu panjang.');
  const scope = await getAdminScope(req.user);
  const departmentId = req.body.department_id ? Number(req.body.department_id) : null;
  if (departmentId !== null && (!Number.isSafeInteger(departmentId) || departmentId < 1)) throw new ApiError(422, 'Bidang tidak valid.');
  if (scope && (!departmentId || !scope.includes(departmentId))) throw new ApiError(403, 'Pilih bidang yang ditugaskan kepada akun admin.');
  if (departmentId === null) throw new ApiError(422, 'Setiap media harus dikaitkan dengan bidang pengunggah.');
  const departmentRows = await Database.query('SELECT id, organization_id FROM departments WHERE id = ? AND is_active = 1 LIMIT 1', [departmentId]);
  if (!departmentRows[0]) throw new ApiError(422, 'Bidang tidak ditemukan atau tidak aktif.');
  const organizationId = Number(departmentRows[0].organization_id);
  if (req.body.organization_id && Number(req.body.organization_id) !== organizationId) throw new ApiError(422, 'Bidang dan organisasi tidak cocok.');
  const provider = getProvider(url.hostname);
  const embedUrl = getEmbedUrl(url, mediaType);
  const result = await Database.execute(
    'INSERT INTO media (organization_id, department_id, uploaded_by, file_name, file_url, provider, media_type, embed_url, mime_type, file_size, alt_text, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'published\')',
    [organizationId, departmentId, req.user.id, fileName, url.toString(), provider, mediaType, embedUrl, mimeType || null, null, altText || null],
  );
  const rows = await Database.query(
    'SELECT m.id, m.organization_id, m.department_id, m.uploaded_by, m.file_name, m.file_url, m.provider, m.media_type, m.embed_url, m.mime_type, m.file_size, m.alt_text, m.created_at, u.name AS uploader_name, d.name AS department_name FROM media m JOIN users u ON u.id = m.uploaded_by LEFT JOIN departments d ON d.id = m.department_id WHERE m.id = ?',
    [result.insertId],
  );
  res.status(201).json({ success: true, data: rows[0] });
}

export async function deleteExternalMedia(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new ApiError(422, 'ID media tidak valid.');
  const scope = await getAdminScope(req.user);
  const rows = await Database.query('SELECT id, department_id, uploaded_by FROM media WHERE id = ? LIMIT 1', [id]);
  const media = rows[0];
  if (!media) throw new ApiError(404, 'Media tidak ditemukan.');
  if (scope && !(scope.includes(Number(media.department_id)) || (!media.department_id && Number(media.uploaded_by) === req.user.id))) {
    throw new ApiError(403, 'Akun admin tidak dapat menghapus media dari bidang lain.');
  }
  await Database.execute('DELETE FROM media WHERE id = ?', [id]);
  res.json({ success: true, message: 'Tautan media berhasil dihapus.' });
}

export async function listPublicMedia(req, res) {
  const type = req.query.type ? String(req.query.type) : '';
  if (type && !allowedTypes.has(type)) throw new ApiError(422, 'Jenis media tidak valid.');
  const conditions = ["m.status = 'published'", "o.status = 'verified'"];
  const params = [];
  if (type) { conditions.push('m.media_type = ?'); params.push(type); }
  const rows = await Database.query(
    `SELECT m.id, m.file_name, m.file_url, m.provider, m.media_type, m.embed_url, m.alt_text, m.created_at, d.name AS department_name, u.name AS uploader_name FROM media m JOIN organizations o ON o.id = m.organization_id JOIN users u ON u.id = m.uploaded_by JOIN departments d ON d.id = m.department_id WHERE ${conditions.join(' AND ')} ORDER BY m.created_at DESC LIMIT 60`,
    params,
  );
  res.json({ success: true, data: rows });
}
