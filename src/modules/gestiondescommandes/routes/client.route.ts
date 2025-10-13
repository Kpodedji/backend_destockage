import * as express from 'express';
import { createClient, deleteClient, getAllClient, getClient, updateClient } from '../controller/client.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const clientsRoutes =  (router: express.Router) => {
  router.post('/api/clients',checkPermission('AddClient'), createClient);
  router.get('/api/clients', checkPermission('ListClient'),getAllClient);
  router.get('/api/clients/:id',checkPermission('ViewClient'), getClient);
  router.delete('/api/clients/:id',checkPermission('DeleteClient'),deleteClient);
  router.put('/api/clients/:id',checkPermission('EditClient'), updateClient);
};