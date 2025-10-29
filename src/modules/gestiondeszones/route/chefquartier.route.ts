import * as express from 'express';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { createChefQuartier } from '../controller/chefquartier.controller';
import { multerErrorHandler } from '../../../configs/response';
import { listen } from '../../../configs/uploads';


export const chefquartierRoute=( router: express.Router) =>{
     router.post('/api/chefquartiermembre', listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },
          {name:"autreFichier[]", maxCount: 1000000}]),createChefQuartier, multerErrorHandler)
}