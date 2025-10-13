import * as express from 'express';

import { checkPermission } from '../../../middlewares/auth.middleware';
import { createContrat, createContratCategorie, deleteContrat, deleteContratCategorie, getAllContrat, getCategoriesNotIn, getContrat, updateContrat } from '../controller/contrat.controller';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const contratsRoutes =  (router: express.Router) => {
  router.post('/api/contrats',checkPermission('AddContrat'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), createContrat,multerErrorHandler);
  router.post('/api/contrats/categories/:contratId',checkPermission('AddContratCategorie'), createContratCategorie);
  router.get('/api/resteante/contratcategories/:contratId',checkPermission('ViewContratCategoriesNotIn'), getCategoriesNotIn);
  router.get('/api/contrats',checkPermission('ListContrat'), getAllContrat);
  router.get('/api/contrats/:id', checkPermission('ViewContrat'),getContrat);
  router.delete('/api/contrats/:id',checkPermission('DeleteContrat'),deleteContrat);
  router.delete('/api/contratcategorie/:contratId/:categorieId',checkPermission('DeleteContratCategorie'),deleteContratCategorie);
  router.put('/api/contrats/:id',checkPermission('EditContrat'), updateContrat);
};