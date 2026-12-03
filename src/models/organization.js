import { Model } from 'schemakit';
import { User } from './user.js';
export class Organization extends Model {static table='organizations';members(){return this.hasMany(OrganizationMember,'organization_id');}}
export class OrganizationMember extends Model {static table='organization_members';organization(){return this.belongsTo(Organization,'organization_id');}user(){return this.belongsTo(User,'user_id');}}
