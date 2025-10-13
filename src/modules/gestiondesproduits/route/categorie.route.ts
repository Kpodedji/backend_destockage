import * as express from 'express';
import { createCategorie, deleteCategorie, getAllCategorie, getCategorie,getAllCategories, updateCategorie, switchTop, getTopCategories, getParentCategories, getMarchandCategories } from '../controller/categorie.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const categoriesRoutes =  (router: express.Router) => {
  router.post('/api/categories',checkPermission('AddCategorie'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), createCategorie, multerErrorHandler);
  //router.get('/api/categories',checkPermission('ListCategorie'), getAllCategorie);
  router.get('/api/categories/nopage',checkPermission('ListCategorie'),getAllCategories);
  //router.get('/api/categories/top',checkPermission('ListTopCategories'),getTopCategories);
  //router.get('/api/categories/parent',checkPermission('ParentCategories'),getParentCategories);
  
  router.get('/api/categories/:id',checkPermission('ViewCategorie'), getCategorie);
  router.get('/api/categories/marchands/:userId',checkPermission('ViewMarchandCategories'), getMarchandCategories);
  router.delete('/api/categories/:id', checkPermission('DeleteCategorie'),deleteCategorie);
  router.put('/api/categorie/top/:id', checkPermission('SwitchTop'),switchTop);
  router.put('/api/categories/:id',checkPermission('EditCategorie'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateCategorie,multerErrorHandler);
};