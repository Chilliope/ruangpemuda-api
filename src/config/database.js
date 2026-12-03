import { Database } from 'schemakit';
import { env } from './env.js';
export async function connectDatabase(){ await Database.connect(env.database); }
export async function closeDatabase(){ if(Database.isConnected()) await Database.close(); }
