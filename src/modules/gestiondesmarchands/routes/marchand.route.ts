import * as express from 'express';
import { createMarchand, deleteMarchand, getAllMarchand, getMarchand, updateMarchand } from '../controller/marchand.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const marchandsRoutes =  (router: express.Router) => {
  router.post('/api/marchands',checkPermission('AddMarchand'), createMarchand);
  router.get('/api/marchands',checkPermission('ListMarchand'), getAllMarchand);
  router.get('/api/marchands/:id', checkPermission('ViewMarchand'),getMarchand);
  router.delete('/api/marchands/:id',checkPermission('DeleteMarchand'),deleteMarchand);
  router.put('/api/marchands/:id',checkPermission('EditMarchand'), updateMarchand);
};