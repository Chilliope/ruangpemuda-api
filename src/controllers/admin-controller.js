import { Database } from 'schemakit';
import slugify from 'slugify';
import { ApiError } from '../utils/api-error.js';

export async function verifyOrganization(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new ApiError(422, 'Invalid organization ID.');
  const result = await Database.execute(
    "UPDATE organizations SET status = 'verified', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [id],
  );
  if (!result.affectedRows) throw new ApiError(404, 'Organization was not found.');
  res.json({ success: true, message: 'Organization verified.' });
}

export async function rejectOrganization(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new ApiError(422, 'Invalid organization ID.');
  const result = await Database.execute(
    "UPDATE organizations SET status = 'rejected', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
    [id],
  );
  if (!result.affectedRows) throw new ApiError(404, 'Organization was not found.');
  res.json({ success: true, message: 'Organization rejected.' });
}

export async function listDepartments(req, res) {
  const organizationId = Number(req.query.organization_id);
  if (!Number.isSafeInteger(organizationId) || organizationId < 1) throw new ApiError(422, 'organization_id is required.');
  const rows = await Database.query('SELECT id, organization_id, name, slug, description, is_active, created_at FROM departments WHERE organization_id = ? ORDER BY name', [organizationId]);
  res.json({ success: true, data: rows });
}

export async function createDepartment(req, res) {
  const organizationId = Number(req.body.organization_id);
  const name = String(req.body.name ?? '').trim();
  const slug = slugify(String(req.body.slug || name), { lower: true, strict: true });
  if (!Number.isSafeInteger(organizationId) || organizationId < 1 || !name || !slug) throw new ApiError(422, 'organization_id, name, and a valid slug are required.');
  const org = await Database.query('SELECT id FROM organizations WHERE id = ? LIMIT 1', [organizationId]);
  if (!org[0]) throw new ApiError(404, 'Organization was not found.');
  try {
    const result = await Database.execute('INSERT INTO departments (organization_id, name, slug, description, is_active) VALUES (?, ?, ?, ?, 1)', [organizationId, name, slug, String(req.body.description ?? '').trim() || null]);
    const [department] = await Database.query('SELECT * FROM departments WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new ApiError(409, 'Department slug already exists in this organization.');
    throw error;
  }
}

export async function listAdminUsers(_req, res) {
  const rows = await Database.query('SELECT id, name, email, avatar_url, platform_role, status, created_at FROM users ORDER BY created_at DESC LIMIT 250');
  const assignments = await Database.query('SELECT ad.user_id, d.id AS department_id, d.name AS department_name FROM admin_departments ad JOIN departments d ON d.id = ad.department_id ORDER BY d.name');
  const byUser = new Map();
  for (const item of assignments) {
    if (!byUser.has(Number(item.user_id))) byUser.set(Number(item.user_id), []);
    byUser.get(Number(item.user_id)).push({ id: Number(item.department_id), name: item.department_name });
  }
  res.json({ success: true, data: rows.map((user) => ({ ...user, departments: byUser.get(Number(user.id)) ?? [] })) });
}

export async function setAdminRole(req, res) {
  const userId = Number(req.params.id);
  const role = String(req.body.role ?? '');
  const departmentIds = Array.isArray(req.body.department_ids) ? [...new Set(req.body.department_ids.map(Number))] : [];
  if (!Number.isSafeInteger(userId) || userId < 1 || !['user', 'admin'].includes(role)) throw new ApiError(422, 'A valid user ID and role (user or admin) are required.');
  if (userId === req.user.id && role !== 'admin') throw new ApiError(422, 'You cannot remove your own administrator access.');
  if (role === 'admin' && departmentIds.length === 0) throw new ApiError(422, 'Assign at least one department to an administrator.');
  if (role === 'user' && departmentIds.length > 0) throw new ApiError(422, 'A regular user cannot receive administrator department assignments.');
  const user = await Database.query('SELECT id FROM users WHERE id = ? LIMIT 1', [userId]);
  if (!user[0]) throw new ApiError(404, 'User was not found.');
  if (departmentIds.length) {
    const placeholders = departmentIds.map(() => '?').join(',');
    const departments = await Database.query(`SELECT id FROM departments WHERE id IN (${placeholders}) AND is_active = 1`, departmentIds);
    if (departments.length !== departmentIds.length) throw new ApiError(422, 'One or more departments are invalid or inactive.');
  }
  await Database.transaction(async (trx) => {
    await trx.execute('UPDATE users SET platform_role = ? WHERE id = ?', [role, userId]);
    await trx.execute('DELETE FROM admin_departments WHERE user_id = ?', [userId]);
    for (const departmentId of departmentIds) await trx.execute('INSERT INTO admin_departments (user_id, department_id) VALUES (?, ?)', [userId, departmentId]);
  });
  res.json({ success: true, message: 'Administrator access updated.', data: { user_id: userId, role, department_ids: departmentIds } });
}

export async function setMemberDepartments(req, res) {
  const userId = Number(req.params.userId);
  const organizationId = Number(req.body.organization_id);
  const departmentIds = Array.isArray(req.body.department_ids) ? [...new Set(req.body.department_ids.map(Number))] : [];
  if (!Number.isSafeInteger(userId) || userId < 1 || !Number.isSafeInteger(organizationId) || organizationId < 1) throw new ApiError(422, 'Valid user_id and organization_id are required.');
  const membership = await Database.query("SELECT user_id FROM organization_members WHERE user_id = ? AND organization_id = ? AND status = 'active' LIMIT 1", [userId, organizationId]);
  if (!membership[0]) throw new ApiError(404, 'Active organization membership was not found.');
  if (departmentIds.length) {
    const placeholders = departmentIds.map(() => '?').join(',');
    const departments = await Database.query(`SELECT id FROM departments WHERE organization_id = ? AND id IN (${placeholders}) AND is_active = 1`, [organizationId, ...departmentIds]);
    if (departments.length !== departmentIds.length) throw new ApiError(422, 'One or more departments do not belong to this organization.');
  }
  await Database.transaction(async (trx) => {
    await trx.execute('DELETE FROM organization_member_departments WHERE organization_id = ? AND user_id = ?', [organizationId, userId]);
    for (const departmentId of departmentIds) await trx.execute('INSERT INTO organization_member_departments (organization_id, user_id, department_id) VALUES (?, ?, ?)', [organizationId, userId, departmentId]);
  });
  res.json({ success: true, data: { user_id: userId, organization_id: organizationId, department_ids: departmentIds } });
}


export async function listOrganizationMembers(req, res) {
  const organizationId = Number(req.query.organization_id);
  if (!Number.isSafeInteger(organizationId) || organizationId < 1) throw new ApiError(422, 'organization_id is required.');
  const rows = await Database.query(
    'SELECT om.organization_id, om.user_id, om.role AS membership_role, om.status AS membership_status, u.name, u.email, u.avatar_url, d.id AS department_id, d.name AS department_name FROM organization_members om JOIN users u ON u.id = om.user_id LEFT JOIN organization_member_departments md ON md.organization_id = om.organization_id AND md.user_id = om.user_id LEFT JOIN departments d ON d.id = md.department_id WHERE om.organization_id = ? ORDER BY u.name, d.name',
    [organizationId],
  );
  const members = new Map();
  for (const row of rows) {
    const key = Number(row.user_id);
    if (!members.has(key)) {
      members.set(key, {
        user_id: key, organization_id: Number(row.organization_id),
        name: row.name, email: row.email, avatar_url: row.avatar_url,
        membership_role: row.membership_role, membership_status: row.membership_status,
        departments: [],
      });
    }
    if (row.department_id) members.get(key).departments.push({ id: Number(row.department_id), name: row.department_name });
  }
  res.json({ success: true, data: [...members.values()] });
}

export async function listComments(req, res) {
  const status = ['visible', 'hidden', 'pending'].includes(String(req.query.status)) ? String(req.query.status) : 'visible';
  const rows = await Database.query('SELECT c.id, c.content_type, c.content_id, c.parent_id, c.body, c.status, c.created_at, u.id AS user_id, u.name AS user_name, u.avatar_url FROM comments c JOIN users u ON u.id = c.user_id WHERE c.status = ? ORDER BY c.created_at DESC LIMIT 200', [status]);
  res.json({ success: true, data: rows });
}

export async function moderateComment(req, res) {
  const id = Number(req.params.id);
  const status = String(req.body.status ?? '');
  if (!Number.isSafeInteger(id) || id < 1 || !['visible', 'hidden', 'pending'].includes(status)) throw new ApiError(422, 'A valid comment ID and status are required.');
  const result = await Database.execute('UPDATE comments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, id]);
  if (!result.affectedRows) throw new ApiError(404, 'Comment was not found.');
  res.json({ success: true, message: 'Comment moderation updated.' });
}
