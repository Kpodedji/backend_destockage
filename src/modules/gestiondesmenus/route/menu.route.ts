import * as express from 'express';
import { createMenu, deleteMenu, getAllMenu, updateMenu } from '../controller/menu.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const MenuRoutes =  (router: express.Router) => {
  router.post('/api/menu',checkPermission('AddMenu'), createMenu);
  router.get('/api/menus', checkPermission('ListMenu'), getAllMenu);
  router.delete('/api/menu/:id', checkPermission('DeleteMenu'),deleteMenu);
  router.put('/api/menu/:id',checkPermission('EditMenu'), updateMenu);
};