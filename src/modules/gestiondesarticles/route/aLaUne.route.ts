import * as express from 'express';
import { createAlaUne, deleteAlaUne, getAlaUne, getAllAlaUne, updateAlaUne } from '../controller/alaUne.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const alaUneRoutes =  (router: express.Router) => {
  // checkPermission('AddAlaUne'),
  router.post('/api/alaUnes',listen.fields([{ name: 'urlImage', maxCount: 1 }]), createAlaUne,multerErrorHandler);
  //router.get('/api/alaUnes',checkPermission('ListAlaUne'), getAllAlaUne);
  // checkPermission('ViewAlaUne'), 
  router.get('/api/alaUnes/:id',getAlaUne);
  // ,checkPermission('DeleteAlaUne')
  router.delete('/api/alaUnes/:id',deleteAlaUne);
  // checkPermission('EditAlaUne'),
  router.put('/api/alaUnes/:id',listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateAlaUne,multerErrorHandler);
};