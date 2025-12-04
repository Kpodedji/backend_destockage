import * as express from 'express';
import { createMandature, deleteMandature, getAllMandature, getAllMandatures, getMandature, updateMandature } from '../controller/mandature.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';


export const MandatureRoutes= (router: express.Router) =>{
    router.post('/api/mandature', createMandature);
    router.get('/api/mandature', getAllMandature);
    router.get('/api/mandature/:id', getMandature)
    router.put('/api/mandature/:id', updateMandature);
    router.delete('/api/mandature/:id', deleteMandature);
    router.get('/api/mandatures',getAllMandatures)
}