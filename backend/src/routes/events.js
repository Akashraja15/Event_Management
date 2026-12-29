import {Router} from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {body,validationResult} from 'express-validator';
import {prisma} from '../db.js';
import {adminOnly} from '../middleware/auth.js';
import {validTimeZone} from '../utils/time.js';
const router=Router();
const uploadDir=path.resolve(process.cwd(),process.env.UPLOAD_DIR||'uploads');fs.mkdirSync(uploadDir,{recursive:true});
const storage=multer.diskStorage({destination:uploadDir,filename:(req,file,cb)=>cb(null,`${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)});
const upload=multer({storage,limits:{files:8,fileSize:5*1024*1024},fileFilter:(req,file,cb)=>['image/jpeg','image/png','image/webp'].includes(file.mimetype)?cb(null,true):cb(new Error('Only JPG, PNG and WebP images are allowed'))});
const include={user:{select:{id:true,username:true,role:true}},category:true,photos:true};
router.post('/',upload.array('photos',8),[body('title').trim().isLength({min:3,max:150}),body('description').trim().isLength({min:5,max:5000}),body('categoryId').isInt({min:1}),body('publishAt').isISO8601({strict:true}),body('timeZone').isString().notEmpty()],async(req,res)=>{
 const errors=validationResult(req);if(!errors.isEmpty()){for(const f of req.files||[])fs.rmSync(f.path,{force:true});return res.status(400).json({message:'Validation failed',errors:errors.array()});}
 if(!validTimeZone(req.body.timeZone))return res.status(400).json({message:'Invalid IANA time zone'});
 const category=await prisma.category.findUnique({where:{id:Number(req.body.categoryId)}});if(!category)return res.status(400).json({message:'Category not found'});
 const publishAt=new Date(req.body.publishAt);if(Number.isNaN(publishAt.getTime()))return res.status(400).json({message:'Invalid publish date'});
 try{const event=await prisma.event.create({data:{title:req.body.title,description:req.body.description,categoryId:category.id,userId:req.user.id,publishAt,timeZone:req.body.timeZone,photos:{create:(req.files||[]).map(f=>({filename:f.filename,originalName:f.originalname,mimeType:f.mimetype,size:f.size}))}},include});res.status(201).json(event);}catch(err){for(const f of req.files||[])fs.rmSync(f.path,{force:true});throw err;}
});
// Public list: only scheduled events whose UTC publication instant has arrived.
router.get('/',async(req,res)=>{const now=new Date();const zone=req.query.timeZone||'UTC';if(!validTimeZone(zone))return res.status(400).json({message:'Invalid timeZone'});const events=await prisma.event.findMany({where:{deletedAt:null,publishAt:{lte:now}},include,orderBy:{publishAt:'asc'}});res.json(events.map(e=>({...e,publishAtLocal:new Intl.DateTimeFormat('en-GB',{timeZone:zone,dateStyle:'medium',timeStyle:'short'}).format(e.publishAt),displayTimeZone:zone})));});
router.get('/admin/all',adminOnly,async(req,res)=>{const status=req.query.status||'all';const where={};if(status==='deleted')where.deletedAt={not:null};else{where.deletedAt=null;if(status==='published')where.publishAt={lte:new Date()};if(status==='waiting')where.publishAt={gt:new Date()};}const events=await prisma.event.findMany({where,include,orderBy:{createdAt:'desc'}});res.json(events.map(e=>({...e,status:e.deletedAt?'deleted':e.publishAt<=new Date()?'published':'waiting'})));});
router.delete('/admin/:id',adminOnly,async(req,res)=>{const id=Number(req.params.id);const mode=req.query.mode||'soft';const event=await prisma.event.findUnique({where:{id},include:{photos:true}});if(!event)return res.status(404).json({message:'Event not found'});if(mode==='permanent'){await prisma.event.delete({where:{id}});for(const p of event.photos)fs.rmSync(path.join(uploadDir,p.filename),{force:true});return res.json({message:'Event permanently deleted'});}await prisma.event.update({where:{id},data:{deletedAt:new Date()}});res.json({message:'Event moved to trash'});});
router.delete('/:id',async(req,res)=>{const id=Number(req.params.id);const event=await prisma.event.findUnique({where:{id}});if(!event||event.deletedAt)return res.status(404).json({message:'Event not found'});if(req.user.role!=='ADMIN'&&event.userId!==req.user.id)return res.status(403).json({message:'You can delete only your own events'});await prisma.event.update({where:{id},data:{deletedAt:new Date()}});res.json({message:'Event moved to trash'});});
router.patch('/admin/:id/restore',adminOnly,async(req,res)=>{const event=await prisma.event.update({where:{id:Number(req.params.id)},data:{deletedAt:null}});res.json(event);});
export default router;
