import * as express from 'express';
import { createSuiviCommande, deleteSuiviCommande, getAllSuiviCommande, getAllSuiviCommandeByCommandeRef, getSuiviCommande, updateSuiviCommande } from '../controller/suiviCommande.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { createSuivi } from '../controller/commande.controller';

export  const suiviCommandesRoutes =  (router: express.Router) => {
  // router.post('/api/suiviCommandes',checkPermission('AddSuiviCommande'), createSuiviCommande);
  // router.get('/api/suiviCommandes',checkPermission('ListSuiviCommande'), getAllSuiviCommande);
  // router.get('/api/suiviCommandes/:id',getSuiviCommande );
  // router.put('/api/suiviCommandes/:id',checkPermission('EditSuiviCommande'), updateSuiviCommande);
  // router.delete('/api/suiviCommandes/:id',checkPermission('DeleteSuiviCommande'),deleteSuiviCommande);

  router.post('/api/suiviCommandes',checkPermission('AddSuiviCommande'), createSuiviCommande);
  router.post('/api/commandes/suivi',checkPermission('AddSuivi'), createSuivi);
  router.get('/api/suiviCommandes', checkPermission('ListeSuiviCommande'),getAllSuiviCommande);
  //router.get('/api/suiviCommandes/traking/:ref', checkPermission('ListeSuiviCommandeByCommandeRef'),getAllSuiviCommandeByCommandeRef);
  router.get('/api/suiviCommandes/:id',checkPermission('ViewSuiviCommande'),getSuiviCommande );
  router.put('/api/suiviCommandes/:id',checkPermission('EditSuiviCommande'), updateSuiviCommande);
  router.delete('/api/suiviCommandes/:id',checkPermission('DeleteSuiviCommande'),deleteSuiviCommande);
};