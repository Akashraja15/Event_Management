import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {PrismaClient} from '@prisma/client';
const prisma=new PrismaClient();
try{
 const adminHash=await bcrypt.hash('Admin@12345',12);const userHash=await bcrypt.hash('User@12345',12);
 await prisma.user.upsert({where:{username:'admin'},update:{},create:{username:'admin',passwordHash:adminHash,role:'ADMIN'}});
 await prisma.user.upsert({where:{username:'eventuser'},update:{},create:{username:'eventuser',passwordHash:userHash,role:'USER'}});
 let root=await prisma.category.findFirst({where:{name:'Technology',parentId:null}});
 if(!root) root=await prisma.category.create({data:{name:'Technology'}});
 let child=await prisma.category.findFirst({where:{name:'Conferences',parentId:root.id}});
 if(!child) child=await prisma.category.create({data:{name:'Conferences',parentId:root.id}});
 const demoUser=await prisma.user.findUnique({where:{username:'eventuser'}});
 const demoEvent=await prisma.event.findFirst({where:{title:'Welcome to Event Portal'}});
 if(!demoEvent) await prisma.event.create({data:{title:'Welcome to Event Portal',description:'This is a sample published event. Create your own event and schedule it for a future date to test the waiting and publication workflow.',publishAt:new Date(Date.now()-60*60*1000),timeZone:'Asia/Kolkata',userId:demoUser.id,categoryId:child.id}});
 console.log('Seed complete. Admin: admin / Admin@12345 | User: eventuser / User@12345');
}finally{await prisma.$disconnect();}
