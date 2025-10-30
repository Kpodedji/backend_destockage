import * as express from 'express';
import { getAllServices,createService, getService, getAllServicesChild,deleteService,updateService } from '../controller/service.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const ServiceRoutes =  (router: express.Router) => {
  // router.post('/api/categorieArticles',checkPermission('AddCategorieArticle'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), createCategorieArticle,multerErrorHandler);
  router.post('/api/service',listen.fields([{ name: 'urlImage', maxCount: 1 }]), createService,multerErrorHandler);
  // router.get('/api/categorieArticles',checkPermission('ListCategorieArticle'), getAllCategorieArticle);
  router.get('/api/services',getAllServices);
  // router.get('/api/categorieArticles/:id',checkPermission('ViewCategorieArticle'),getCategorieArticle );
  router.get('/api/service/:id',getService );
  //router.get('/api/categorieArticleChilds',checkPermission('ListCategorieArticleChild'),getAllCategorieArticleChild );
  // router.put('/api/categorieArticles/:id',checkPermission('EditCategorieArticle'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateCategorieArticle,multerErrorHandler);
  router.put('/api/service/:id',listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateService,multerErrorHandler);
  // router.delete('/api/categorieArticles/:id',checkPermission('DeleteCategorieArticle'),deleteCategorieArticle);
  router.delete('/api/service/:id',deleteService);

};