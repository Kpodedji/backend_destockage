import * as express from 'express';
import { createMenu, deleteMenu, getAllMenu, updateMenu } from '../controller/menu.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

// export  const MenuRoutes =  (router: express.Router) => {
//   router.post('/api/menu', createMenu);
//   router.get('/api/menus', getAllMenu);
//   router.delete('/api/menu/:id',deleteMenu);
//   router.put('/api/menu/:id', updateMenu);
// };