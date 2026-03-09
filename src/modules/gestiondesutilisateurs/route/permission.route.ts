import * as express from 'express';
import { createPermission, deletePermission, getPermissionNotIn, getAllPermissions, getPermission, getPermissions, updatePermission } from '../controller/permission.controller';

export const permissionsRoutes = (router: express.Router) => {
  router.post('/api/permissions',                  createPermission);
  router.get('/api/permissions',                   getPermissions);
  router.get('/api/all/permissions',               getAllPermissions);
  router.get('/api/permissions/:id',               getPermission);
  router.get('/api/resteante/permissions/:userId', getPermissionNotIn);
  router.delete('/api/permissions/:id',            deletePermission);
  router.put('/api/permissions/:id',               updatePermission);
};