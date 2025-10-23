import * as express from 'express';
import { PostArticleMandature } from '../entity/postemembremandature';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { assignPosteToMandature } from '../controller/postemembremandature.controller';


export const PostMandatureMembre= (router: express.Router) =>{
   router.post('/api/postmandaturembr', assignPosteToMandature)
}