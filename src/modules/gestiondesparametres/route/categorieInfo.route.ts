import * as express from 'express';
import { createCategorieInfo, deleteCategorieInfo, getAllCategorieInfo, getCategorieInfo, updateCategorieInfo } from '../controller/categorieInfo.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const categorieInfosRoutes =  (router: express.Router) => {
  // ,checkPermission('AddCategorieInfo')
  router.post('/api/categorieInfos', createCategorieInfo);
  // checkPermission('ListCategorieInfo'),
  router.get('/api/categorieInfos', getAllCategorieInfo);
  // checkPermission('ViewCategorieInfo'),
  router.get('/api/categorieInfos/:id', getCategorieInfo);
  // ,checkPermission('DeleteCategorieInfo')
  router.delete('/api/categorieInfos/:id',deleteCategorieInfo);
  // checkPermission('EditCategorieInfo'),
  router.put('/api/categorieInfos/:id', updateCategorieInfo);
};