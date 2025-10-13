import * as express from 'express';
import { getAllUsers,updatePassword, deleteUser, updateUser, getUser, createUser, ChangerPasswordAdmin, switchUser, maxUser, getAllLivreurs, addLivreurCommande, deleteZoneLivreur, getLivreurByZone, getZonesNotIn, addZonesNotIn, getUsers, updateUsers } from '../controller/user.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { createContactUser, getAllContactsUser } from '../controller/contactUser.controller';

export const userRoutes = (router: express.Router) => {
  router.get('/api/users',checkPermission('ListUser'), getAllUsers);
  router.get('/api/livreurs',checkPermission('ListLivreur'), getAllLivreurs);
  router.get('/api/zone/livreurs/:id', checkPermission('LivreurByZone'),getLivreurByZone);
  router.get('/api/zonerestant/livreurs/:userId',checkPermission('LivreurZonesNotIn'), getZonesNotIn);
  router.get('/api/maxusers/:id', checkPermission('MaxUser'),maxUser);
  router.post('/api/users',checkPermission('AddUser'), createUser);
  router.post('/api/commande/livreur',checkPermission('AddLivreurCommande'),addLivreurCommande);
  router.post('/api/zone/livreur/:userId',checkPermission('LivreurByZonesNotIn'),addZonesNotIn);
  router.put("/api/user/password",updatePassword)
  router.get('/api/user', getUser);
  router.put('/api/user', updateUser);
  router.get('/api/users/:id', checkPermission('ViewUser'), getUsers);
 
  router.delete('/api/users/:id', checkPermission('DeleteUser'), deleteUser);
  router.delete('/api/zone/livreur/:userId/:communeId',checkPermission('DeleteZoneLivreur'),deleteZoneLivreur);
  router.put("/api/users/password/:id", checkPermission('UpdatePassword'),updatePassword)
  router.put("/api/users/password/admin/:id", checkPermission('ChangerPasswordAdmin'),ChangerPasswordAdmin)
  router.put('/api/users/:id', checkPermission('EditUser'), updateUsers);
  router.put('/api/user/statut/:id',checkPermission('SwitchUser'), switchUser);

  router.post("/api/create/contact/user",createContactUser)
  router.get("/api/create/contact/user",getAllContactsUser)

  // router.get('/api/users', getAllUsers);
  // router.post('/api/users', createUser);
  // router.get('/api/users/:id', getUser);
  // router.delete('/api/users/:id', deleteUser);
  // router.put("/api/users/password/:id", updatePassword)
  // router.put("/api/users/password/admin/:id", ChangerPasswordAdmin)
  // router.put('/api/users/:id', updateUser);
};