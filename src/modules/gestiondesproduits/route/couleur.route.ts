import * as express from 'express';
import { createCouleur, deleteCouleur, getAllCouleur, getCouleur, updateCouleur } from '../controller/couleur.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const couleursRoutes =  (router: express.Router) => {
  router.post('/api/couleurs',checkPermission('AddCouleur'), createCouleur);
  //router.get('/api/couleurs', checkPermission('ListCouleur'), getAllCouleur);
  router.get('/api/couleurs/:id', checkPermission('ViewCouleur'), getCouleur);
  router.delete('/api/couleurs/:id', checkPermission('DeleteCouleur'),deleteCouleur);
  router.put('/api/couleurs/:id',checkPermission('EditCouleur'), updateCouleur);
};