import * as express from 'express';
import { createCommande, deleteCommande, deleteLivreurCommande, getAllCommande, getAllCommandeClient, getCommande, getProduitCommande, getSuiviCommandeSuivivant, isLastStatus, updateCommande } from '../controller/commande.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const commandesRoutes =  (router: express.Router) => {
  // router.post('/api/create-checkout-session', createCheckoutSession);
  //router.post('/api/commandes', checkPermission('AddCommande'), createCommande);
  router.get('/api/commandes', checkPermission('ListCommande'),getAllCommande);
  //router.get('/api/clientCommandes', checkPermission('ListCommandeClient'),getAllCommandeClient);
  router.get('/api/clientCommandes',getAllCommandeClient);
  router.get('/api/commandes/:id', checkPermission('ViewCommande'), getCommande);
  router.get('/api/produitcommandes/:id', checkPermission('ListProduitCommande'), getProduitCommande);
  router.get('/api/suivicommandes/suivant/:commandeId',  checkPermission('ListSuiviCommandeSuivant'),getSuiviCommandeSuivivant);
  router.get('/api/commandes/:commandeId/isLastStatus', checkPermission('isLastStatus'),isLastStatus);
  router.delete('/api/commandes/:id',checkPermission('AnnulerCommande'),deleteCommande);
  router.delete('/api/livreur/commande/:userId/:commandeId',  checkPermission('DeleteLivreurCommande'),deleteLivreurCommande);
  router.put('/api/commandes/:id', checkPermission('EditCommande'), updateCommande);
};