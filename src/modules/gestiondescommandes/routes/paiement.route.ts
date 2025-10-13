import * as express from 'express';
import { createCheckoutSession, getStripeSession, myStripeWebhook } from '../controller/paiement.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import bodyParser from 'body-parser';

export  const paiementsRoutes =  (router: express.Router) => {
  router.post('/api/create-checkout-session', createCheckoutSession);
  router.post('/api/get-stripe-session', getStripeSession);
  router.post('/api/webhooks', myStripeWebhook);
};