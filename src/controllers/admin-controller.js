import { DB } from 'schemakit';
import { ApiError } from '../utils/api-error.js';

export async function verifyOrganization(req, res) {
  const id = Number(req.params.id);
  const organization = await DB.table('organizations').where('id', id).first();
  if (!organization) throw new ApiError(404, 'Organization not found.');
  await DB.table('organizations').where('id', id).update({ status: 'verified' });
  const data = await DB.table('organizations').where('id', id).first();
  res.json({ success: true, message: 'Organization verified.', data });
}
export async function rejectOrganization(req, res) {
  const id = Number(req.params.id);
  const organization = await DB.table('organizations').where('id', id).first();
  if (!organization) throw new ApiError(404, 'Organization not found.');
  await DB.table('organizations').where('id', id).update({ status: 'rejected' });
  const data = await DB.table('organizations').where('id', id).first();
  res.json({ success: true, message: 'Organization rejected.', data });
}
