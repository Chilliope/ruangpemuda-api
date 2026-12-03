import { Database, DB } from 'schemakit';
import { Organization } from '../models/organization.js';
import { ApiError } from '../utils/api-error.js';
import slugify from 'slugify';

export async function createOrganization({ userId, name, description, type }) {
  const base = slugify(String(name), { lower: true, strict: true });
  if (!base) throw new ApiError(422, 'Organization name is invalid.');
  const slug = `${base}-${Date.now().toString(36)}`;

  const organizationId = await Database.transaction(async (trx) => {
    const inserted = await trx.execute(
      "INSERT INTO organizations (name, slug, description, type, status, created_by) VALUES (?, ?, ?, ?, 'pending', ?)",
      [name.trim(), slug, description?.trim() || null, type, userId],
    );
    await trx.execute(
      "INSERT INTO organization_members (organization_id, user_id, role, status) VALUES (?, ?, 'owner', 'active')",
      [inserted.insertId, userId],
    );
    return inserted.insertId;
  });

  return Organization.find(organizationId);
}

export async function listUserOrganizations(userId) {
  return DB.table('organization_members')
    .join('organizations', 'organization_members.organization_id', '=', 'organizations.id')
    .select(
      'organizations.id', 'organizations.name', 'organizations.slug',
      'organizations.type', 'organizations.status', 'organization_members.role',
      'organization_members.status as membership_status',
    )
    .where('organization_members.user_id', userId)
    .orderBy('organizations.name').get();
}

export async function requestToJoinOrganization({ organizationId, userId }) {
  const organization = await Organization.find(organizationId);
  if (!organization || organization.status !== 'verified') {
    throw new ApiError(404, 'Verified organization was not found.');
  }
  const existing = await DB.table('organization_members')
    .where('organization_id', organizationId).where('user_id', userId).first();
  if (existing) throw new ApiError(409, 'You already have a membership or pending request.');
  await DB.table('organization_members').insert({
    organization_id: organizationId, user_id: userId,
    role: 'contributor', status: 'pending',
  });
  return { message: 'Membership request submitted for approval.' };
}
