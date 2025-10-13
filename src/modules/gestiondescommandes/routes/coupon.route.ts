import * as express from 'express';
import { createCoupon, deleteCoupon, getAllCoupon, getCoupon, switchCoupon, updateCoupon, getCouponByCode } from '../controller/coupon.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
export  const couponsRoutes =  (router: express.Router) => {
  router.post('/api/coupons',checkPermission('AddCoupon'), createCoupon);
  router.get('/api/coupons',checkPermission('ListCoupon'), getAllCoupon);
  router.get('/api/coupons/:id',checkPermission('ViewCoupon'), getCoupon);
  router.get('/api/coupons/coupon/:code', checkPermission('ViewCouponByCode'),getCouponByCode);
  router.put('/api/coupon/statut/:id',checkPermission('SwitchCoupon'), switchCoupon);
  router.delete('/api/coupons/:id',checkPermission('DeleteCoupon'),deleteCoupon);
  router.put('/api/coupons/:id',checkPermission('EditCoupon'), updateCoupon);
};