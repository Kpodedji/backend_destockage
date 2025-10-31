import * as express from 'express';
import { createMenu, deleteMenu, getAllMenu, getAllSousMenus, getMenu, updateMenu } from '../controller/menu.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const MenuRoutes =  (router: express.Router) => {
  router.post('/api/menu', createMenu);
  router.get('/api/menus', getAllMenu);
  router.get('/api/sousmenus', getAllSousMenus)
  router.delete('/api/menu/:id',deleteMenu);
  router.get('/api/menu/:id', getMenu)
  router.put('/api/menu/:id', updateMenu);
};