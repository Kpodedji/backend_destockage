import * as express from 'express';
import { createModeLivraison, deleteModeLivraison, getAllModeLivraison, getModeLivraison, updateModeLivraion } from '../controller/modelivraison.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
export  const modeslivraisonRoutes =  (router: express.Router) => {
  router.post('/api/modeslivraison',checkPermission('AddModeLivraison'), createModeLivraison);
  router.get('/api/modeslivraison',checkPermission('ListModeLivraison'), getAllModeLivraison);
  router.get('/api/modeslivraison/:id',checkPermission('ViewModeLivraison'), getModeLivraison);
  router.delete('/api/modeslivraison/:id',checkPermission('DeleteModeLivraison'),deleteModeLivraison);
  router.put('/api/modeslivraison/:id',checkPermission('EditModeLivraison'),updateModeLivraion);
};