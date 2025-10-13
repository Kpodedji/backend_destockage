import * as express from 'express';
import { createAdresseLivraison, deleteAdresseLivraison,getAdressesLivraisonByUser, getAdresseLivraison, getAllAdresseLivraison, updateAdresseLivraison } from '../controller/adresselivraison.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const adressesLivraisonRoutes =  (router: express.Router) => {
  router.post('/api/adressesLivraison', checkPermission('AddAdresseLivraison'), createAdresseLivraison);
  router.get('/api/adressesLivraison', checkPermission('ListAdresseLivraison'),getAllAdresseLivraison);
  router.get("/api/getAdressesLivraisonByUser",getAdressesLivraisonByUser);
  router.get('/api/adressesLivraison/:id',checkPermission('ViewAdresseLivraison'), getAdresseLivraison);
  router.delete('/api/adressesLivraison/:id',checkPermission('DeleteAdresseLivraison'),deleteAdresseLivraison);
  router.put('/api/adressesLivraison/:id', checkPermission('EditAdresseLivraison'),updateAdresseLivraison);
};