import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/user.js';
import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';
export const authenticate=asyncHandler(async(req,res,next)=>{const[scheme,token]=String(req.headers.authorization??'').split(' ');if(scheme!=='Bearer'||!token)throw new ApiError(401,'Authentication is required.');let payload;try{payload=jwt.verify(token,env.jwtSecret,{issuer:'ruang-pemuda-api'});}catch{throw new ApiError(401,'Invalid or expired access token.');}const user=await User.find(Number(payload.sub));if(!user||user.status!=='active')throw new ApiError(401,'Account is unavailable.');req.user={id:Number(user.id),name:user.name,email:user.email,platformRole:user.platform_role,status:user.status};next();});
export function signAccessToken(user){return jwt.sign({sub:String(user.id),role:user.platform_role},env.jwtSecret,{expiresIn:env.jwtExpiresIn,issuer:'ruang-pemuda-api'});}

export function requirePlatformRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.platformRole)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    next();
  };
}
