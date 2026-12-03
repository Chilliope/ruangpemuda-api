import bcrypt from 'bcryptjs';
import { User } from '../models/user.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/api-error.js';
import { signAccessToken } from '../middleware/auth.js';
function safeUser(user){return{id:Number(user.id),name:user.name,email:user.email,platform_role:user.platform_role,status:user.status,created_at:user.created_at};}
export async function registerUser({name,email,password}){const normalized=String(email).trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(normalized))throw new ApiError(422,'A valid email is required.');if(String(password).length<8)throw new ApiError(422,'Password must be at least 8 characters.');if(await User.where('email',normalized).first())throw new ApiError(409,'Email is already registered.');const password_hash=await bcrypt.hash(password,env.bcryptRounds);const user=await User.create({name:String(name).trim(),email:normalized,password_hash,platform_role:'user',status:'active'});return{user:safeUser(user),token:signAccessToken(user)};}
export async function loginUser({email,password}){const user=await User.where('email',String(email).trim().toLowerCase()).first();if(!user||user.status!=='active'||!(await bcrypt.compare(password,user.password_hash)))throw new ApiError(401,'Email or password is incorrect.');return{user:safeUser(user),token:signAccessToken(user)};}
