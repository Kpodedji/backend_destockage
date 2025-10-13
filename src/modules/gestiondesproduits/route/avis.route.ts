import * as express from 'express';
import { createAvis, deleteAvis, getAllAvis, getAllAvisByProduct, getAvis, updateAvis } from '../controller/avis.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const avisRoutes =  (router: express.Router) => {
  router.post('/api/avis', checkPermission('AddAvis'),createAvis);
  router.get('/api/avis', checkPermission('ListAvis'),getAllAvis);
  router.get('/api/avis/:productId',checkPermission('ListAvisByProduct'), getAllAvisByProduct);
  router.get('/api/avis/:id',checkPermission('ViewAvis'), getAvis);
  router.delete('/api/avis/:id',checkPermission('DeleteAvis'),deleteAvis);
  // router.put('/api/avis/:id', updateAvis);
};