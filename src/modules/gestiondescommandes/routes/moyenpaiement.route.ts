import * as express from 'express';
import { createMoyenPaiement, deleteMoyenPaiement, getAllMoyenPaiement, getmoyenPaiement, updateMoyenPaiement } from '../controller/moyenpaiement.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const moyensPaiementRoutes =  (router: express.Router) => {
  router.post('/api/moyensPaiement',checkPermission('AddMoyenPaiement'),createMoyenPaiement);
  router.get('/api/moyensPaiement',checkPermission('ListMoyenPaiement'),getAllMoyenPaiement);
  router.get('/api/moyensPaiement/:id',checkPermission('ViewMoyenPaiement'), getmoyenPaiement);
  router.delete('/api/moyensPaiement/:id',checkPermission('DeleteMoyenPaiement'),deleteMoyenPaiement);
  router.put('/api/moyensPaiement/:id',checkPermission('EditMoyenPaiement'),updateMoyenPaiement);
};