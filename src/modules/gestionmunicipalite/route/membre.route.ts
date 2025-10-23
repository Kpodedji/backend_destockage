import * as express from 'express';
import { getAllMembre, updateMembre } from '../controller/membre.controller'; 
import { checkPermission } from '../../../middlewares/auth.middleware';

export const MembreRoutes= (router: express.Router) =>{
    router.get('/api/membre',getAllMembre)
    router.put('/api/membre/:id', updateMembre );
}