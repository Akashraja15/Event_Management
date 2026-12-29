import {Router} from 'express';
import {body,validationResult} from 'express-validator';
import {prisma} from '../db.js';
import {adminOnly} from '../middleware/auth.js';
const router=Router();
async function tree(parentId=null){const rows=await prisma.category.findMany({where:{parentId},orderBy:{name:'asc'}});return Promise.all(rows.map(async x=>({...x,children:await tree(x.id)})));}
router.get('/',async(req,res)=>res.json(await tree()));
router.post('/',adminOnly,[body('name').trim().isLength({min:2,max:80}),body('parentId').optional({nullable:true}).isInt({min:1})],async(req,res)=>{
 const e=validationResult(req);if(!e.isEmpty())return res.status(400).json({errors:e.array()});
 const parentId=req.body.parentId?Number(req.body.parentId):null;
 if(parentId && !await prisma.category.findUnique({where:{id:parentId}}))return res.status(404).json({message:'Parent category not found'});
 try{const category=await prisma.category.create({data:{name:req.body.name,parentId}});res.status(201).json(category);}catch{return res.status(409).json({message:'Category already exists under this parent'});}
});
router.delete('/:id',adminOnly,async(req,res)=>{const id=Number(req.params.id);const used=await prisma.event.count({where:{categoryId:id}});const children=await prisma.category.count({where:{parentId:id}});if(used||children)return res.status(409).json({message:'Move/delete child categories and events before deleting this category'});try{await prisma.category.delete({where:{id}});res.json({message:'Category deleted'});}catch{return res.status(404).json({message:'Category not found'});}});
export default router;
