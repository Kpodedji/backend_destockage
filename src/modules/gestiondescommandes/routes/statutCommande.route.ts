import * as express from 'express';
import { createStatutCommande, deleteStatutCommande, getAllStatutCommande, getStatutCommande, updateStatutCommande } from '../controller/statutCommande.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { multerErrorHandler } from '../../../configs/response';

export  const statutCommandesRoutes =  (router: express.Router) => {
  // router.post('/api/statutCommandes',checkPermission('AddStatutCommande'),listen.fields([{ name: 'icon', maxCount: 1 }]), createStatutCommande);
  // router.get('/api/statutCommandes',checkPermission('ListStatutCommande'), getAllStatutCommande);
  // router.get('/api/statutCommandes/:id',getStatutCommande );
  // router.put('/api/statutCommandes/:id',checkPermission('EditStatutCommande'),listen.fields([{ name: 'icon', maxCount: 1 }]), updateStatutCommande);
  // router.delete('/api/statutCommandes/:id',checkPermission('DeleteStatutCommande'),deleteStatutCommande);

  router.post('/api/statutCommandes',checkPermission('AddStatutCommande'),listen.fields([{ name: 'icon', maxCount: 1 }]), createStatutCommande,multerErrorHandler);
  router.get('/api/statutCommandes',checkPermission('ListStatutCommande'), getAllStatutCommande);
  router.get('/api/statutCommandes/:id',checkPermission('ViewStatutCommande'),getStatutCommande );
  router.put('/api/statutCommandes/:id',checkPermission('EditStatutCommande'),listen.fields([{ name: 'icon', maxCount: 1 }]), updateStatutCommande,multerErrorHandler);
  router.delete('/api/statutCommandes/:id',checkPermission('DeleteStatutCommande'),deleteStatutCommande);
};