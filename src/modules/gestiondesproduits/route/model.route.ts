import * as express from 'express';
import { createModel, createModeleCategorie, deleteModel, deleteModeleCategorie, getAllModel, getCategoriesNotIn, getModel, updateModel } from '../controller/model.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const modelsRoutes =  (router: express.Router) => {
  router.post('/api/models',checkPermission('AddModel'), createModel);
  router.get('/api/models',checkPermission('ListModel'), getAllModel);
  router.get('/api/models/:id',checkPermission('ViewModel'), getModel);
  router.post('/api/modeles/categories/:id',checkPermission('AddModeleCategorie'), createModeleCategorie);
  router.get('/api/resteante/modelcategories/:modeleId', checkPermission('ViewModeleCategoriesNotIn'),getCategoriesNotIn);
  router.delete('/api/modelecategorie/:id',checkPermission('DeleteModeleCategorie'),deleteModeleCategorie);
  router.delete('/api/models/:id', checkPermission('DeleteModele'), deleteModel);
  router.put('/api/models/:id', checkPermission('EditModel'), updateModel);
};