import * as express from 'express';
import { createCategorieArticle, deleteCategorieArticle, getAllCategorieArticle, getAllService,getAllCategorieArticleChild, getAllServices, getCategorieArticle, updateCategorieArticle } from '../controller/categorieArticle.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const categorieArticlesRoutes =  (router: express.Router) => {
  // router.post('/api/categorieArticles',checkPermission('AddCategorieArticle'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), createCategorieArticle,multerErrorHandler);
  router.post('/api/categorieArticles',listen.fields([{ name: 'urlImage', maxCount: 1 }]), createCategorieArticle,multerErrorHandler);
  // router.get('/api/categorieArticles',checkPermission('ListCategorieArticle'), getAllCategorieArticle);
  router.get('/api/categorieArticles',getAllCategorieArticle);
  router.get('/api/services',getAllServices);
  router.get('/api/service',getAllService)
  // router.get('/api/categorieArticles/:id',checkPermission('ViewCategorieArticle'),getCategorieArticle );
  router.get('/api/categorieArticles/:id',getCategorieArticle );
  //router.get('/api/categorieArticleChilds',checkPermission('ListCategorieArticleChild'),getAllCategorieArticleChild );
  // router.put('/api/categorieArticles/:id',checkPermission('EditCategorieArticle'),listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateCategorieArticle,multerErrorHandler);
  router.put('/api/categorieArticles/:id',listen.fields([{ name: 'urlImage', maxCount: 1 }]), updateCategorieArticle,multerErrorHandler);
  // router.delete('/api/categorieArticles/:id',checkPermission('DeleteCategorieArticle'),deleteCategorieArticle);
  router.delete('/api/categorieArticles/:id',deleteCategorieArticle);

};