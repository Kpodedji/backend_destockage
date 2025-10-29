import * as express from 'express';
import { getAllMembre, getMembre, updateMembre } from '../controller/membre.controller'; 
import { checkPermission } from '../../../middlewares/auth.middleware';
import { multerErrorHandler } from '../../../configs/response';
import { listen } from '../../../configs/uploads';


export const MembreRoutes= (router: express.Router) =>{
    router.get('/api/membre',getAllMembre)
    router.put('/api/membre/:id',listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },
          {name:"autreFichier[]", maxCount: 1000000}]), updateMembre );
    router.get('/api/membre/:id', getMembre)
}