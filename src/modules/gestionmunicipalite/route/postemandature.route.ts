import * as express from 'express';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { assignPosteToMandature } from '../controller/postemembremandature.controller';


export const PostMandatureMembreRoute= (router: express.Router) =>{
   router.post('/api/postmandaturembr', assignPosteToMandature)
}