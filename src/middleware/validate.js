import { ApiError } from '../utils/api-error.js';
export function requireFields(fields){return(req,res,next)=>{const missing=fields.filter(f=>req.body?.[f]===undefined||req.body?.[f]===null||String(req.body[f]).trim()==='');if(missing.length)return next(new ApiError(422,'Validation failed.',{missing}));next();};}
