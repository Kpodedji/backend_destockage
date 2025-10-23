import * as express from 'express';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { assignPosteToMandature } from '../controller/postemembremandature.controller';
import { multerErrorHandler } from '../../../configs/response';
import { listen } from '../../../configs/uploads';

export const PostMandatureMembreRoute= (router: express.Router) =>{
   router.post('/api/postmandaturembr', listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },
      {name:"autreFichier[]", maxCount: 1000000}]),assignPosteToMandature, multerErrorHandler)
} 