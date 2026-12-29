import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
export async function auth(req,res,next){
  try {
    const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
    if(!token) return res.status(401).json({message:'Authentication required'});
    const payload=jwt.verify(token,process.env.JWT_SECRET);
    const user=await prisma.user.findUnique({where:{id:payload.id}});
    if(!user || user.sessionVersion!==payload.sv) return res.status(401).json({message:'You logged in from another browser. This session has been logged out.'});
    req.user={id:user.id,username:user.username,role:user.role,sessionVersion:user.sessionVersion}; next();
  } catch { return res.status(401).json({message:'Invalid or expired session'}); }
}
export const adminOnly=(req,res,next)=>req.user?.role==='ADMIN'?next():res.status(403).json({message:'Admin access required'});
