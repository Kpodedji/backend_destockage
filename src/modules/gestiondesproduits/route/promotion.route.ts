import * as express from 'express';
import { createPromotion, deletePromotion, getAllPromotion, getPromotion, updatePromotion } from '../controller/promotion.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const promotionsRoutes =  (router: express.Router) => {
  router.post('/api/promotions', checkPermission('AddPromotion'), createPromotion);
  router.get('/api/promotions', checkPermission('ListPromotion'), getAllPromotion);
  router.get('/api/promotions/:id',  checkPermission('ViewPromotion'),getPromotion);
  router.delete('/api/promotions/:id', checkPermission('DeletePromotion'), deletePromotion);
  router.put('/api/promotions/:id', checkPermission('EditPromotion'), updatePromotion);
};