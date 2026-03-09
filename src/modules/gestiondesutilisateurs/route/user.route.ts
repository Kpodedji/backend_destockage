import * as express from 'express';
import { createUser, deleteUser, getAllUser, getUser, updateUser } from '../controller/user.controller';

export const UserRoute = (router: express.Router) => {
  router.get('/api/User',                getAllUser);
  router.post('/api/creeruser',          createUser);
  router.get('/api/users/:id',           getUser);       // ✅ /:id ajouté
  router.put('/api/Modifieruser/:id',    updateUser);    // ✅ /:id ajouté
  router.delete('/api/supprimerusers/:id', deleteUser);  // ✅ /:id ajouté
};