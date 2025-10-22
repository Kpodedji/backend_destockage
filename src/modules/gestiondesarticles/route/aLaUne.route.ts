import * as express from 'express';
import { createAlaUne, deleteAlaUne, getAlaUne, getAllAlaUne, updateAlaUne } from '../controller/alaUne.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const alaUneRoutes =  (router: express.Router) => {
  // checkPermission('AddAlaUne'),
  router.post('/api/alaUnes',listen.fields([{ name: 'urlImage', maxCount: 1 }]), createAlaUne,multerErrorHandler);
  //router.get('/api/alaUnes',checkPermission('ListAlaUne'), getAllAlaUne);
  router.get('/api/alaUnes', getAllAlaUne);
  router.get('/api/alaUnes/:id',checkPermission('ViewAlaUne'), getAlaUne);
  router.delete('/api/alaUnes/:id',checkPermission('DeleteAlaUne'),deleteAlaUne);
  router.put('/api/alaUnes/:id',checkPermission('EditAlaUne'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateAlaUne,multerErrorHandler);
};