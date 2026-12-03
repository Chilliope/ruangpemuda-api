import { createOrganization,listUserOrganizations,requestToJoinOrganization } from '../services/organization-service.js';
export async function store(req,res){const data=await createOrganization({userId:req.user.id,...req.body});res.status(201).json({success:true,message:'Organization submitted for verification.',data});}
export async function mine(req,res){res.json({success:true,data:await listUserOrganizations(req.user.id)});}
export async function join(req,res){const data=await requestToJoinOrganization({organizationId:Number(req.params.id),userId:req.user.id});res.status(202).json({success:true,data});}
