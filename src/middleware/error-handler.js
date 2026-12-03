import { env } from '../config/env.js';
export function notFoundHandler(req,res){res.status(404).json({success:false,message:`Route not found: ${req.method} ${req.originalUrl}`});}
export function errorHandler(error,req,res,next){const statusCode=Number(error.statusCode)||500;if(statusCode>=500)console.error(error);res.status(statusCode).json({success:false,message:statusCode>=500&&env.nodeEnv==='production'?'An unexpected server error occurred.':error.message,...(error.details&&statusCode<500?{details:error.details}:{})});}
