import * as express from 'express';
import { createMarque, createMarqueCategorie, deleteMarque, deleteMarqueCategorie, getAllMarque, getCategoriesNotIn, getMarque, updateMarque } from '../controller/marque.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const marquesRoutes =  (router: express.Router) => {
  router.post('/api/marques', checkPermission('AddMarque'), createMarque);
  //router.get('/api/marques', checkPermission('ListMarque'), getAllMarque);
  router.get('/api/marques/:id',checkPermission('ViewMarque'),  getMarque);
  router.post('/api/marques/categories/:id', checkPermission('AddMarqueCategorie'), createMarqueCategorie);                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               
  router.get('/api/resteante/marquecategories/:marqueId', checkPermission('ViewMarqueCategoriesNotIn'), getCategoriesNotIn);
  router.delete('/api/marquecategorie/:id', checkPermission('DeleteMarqueCategorie'),deleteMarqueCategorie);
  router.delete('/api/marques/:id', checkPermission('DeleteMarque'), deleteMarque);
  router.put('/api/marques/:id', checkPermission('EditMarque'), updateMarque);
};