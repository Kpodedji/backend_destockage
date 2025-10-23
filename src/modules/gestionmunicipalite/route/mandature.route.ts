import * as express from 'express';
import { createMandature, getAllMandature } from '../controller/mandature.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';


export const MandatureRoutes= (router: express.Router) =>{
    router.post('/api/mandature', createMandature);
    router.get('/api/mandature', getAllMandature);
}