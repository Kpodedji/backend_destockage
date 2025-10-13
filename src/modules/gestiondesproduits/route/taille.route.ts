import * as express from 'express';
import { createTaille, createTailleCategorie, deleteTaille, deleteTailleCategorie, getAllTaille, getCategoriesNotIn, getTaille, updateTaille } from '../controller/taille.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const taillesRoutes =  (router: express.Router) => {
  router.post('/api/tailles', checkPermission('AddTaille'), createTaille);
  //router.get('/api/tailles', checkPermission('ListTaille'), getAllTaille);
  router.post('/api/tailles/categories/:id',checkPermission('AddTailleCategorie'), createTailleCategorie);
  router.get('/api/resteante/taillecategories/:tailleId',checkPermission('ListTailleCategorieNotIn'), getCategoriesNotIn);
  router.delete('/api/taillecategorie/:id',checkPermission('DeleteTailleCategorie'),deleteTailleCategorie);
  router.get('/api/tailles/:id',checkPermission('ViewTaille'), getTaille);
  router.delete('/api/tailles/:id', checkPermission('DeleteTaille'), deleteTaille);
  router.put('/api/tailles/:id', checkPermission('EditTaille'),  updateTaille);
};