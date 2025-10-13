import * as express from 'express';
import { createPoids, createPoidsCategorie, deletePoids, deletePoidsCategorie, getAllPoids, getCategoriesNotIn, getPoids, updatePoids } from '../controller/poids.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const poidsRoutes =  (router: express.Router) => {
  router.post('/api/poids',checkPermission('AddPoids'),  createPoids);
 // router.get('/api/poids',checkPermission('ListPoids'), getAllPoids);
  router.get('/api/poids/:id', checkPermission('ViewPoids'),getPoids);
  router.post('/api/poids/categories/:id', checkPermission('AddPoidsCategorie'),createPoidsCategorie);
  router.get('/api/resteante/poidscategories/:poidsId', checkPermission('ViewPoidsCategoriesNotIn'),getCategoriesNotIn);
  router.delete('/api/poidscategorie/:id',checkPermission('DeletePoidsCategorie'),deletePoidsCategorie);
  router.delete('/api/poids/:id',checkPermission('DeletePoids') ,deletePoids);
  router.put('/api/poids/:id',checkPermission('EditPoids'), updatePoids);
};