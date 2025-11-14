import * as express from 'express';
import { createMenu, deleteMenu, getAllMenu, getAllMenus, getAllSousMenus, getArticlesByMenuId, getMenu, getSousMenu, updateMenu } from '../controller/menu.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import path from "path";
import multer from "multer";
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/menus"); // chemin où tu veux stocker tes fichiers
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

const upload = multer({ storage });

export  const MenuRoutes =  (router: express.Router) => {
  router.post('/api/menus', upload.fields([
    { name: "image", maxCount: 1 },
    { name: "icone", maxCount: 1 },
  ]),
  createMenu
);
  router.get('/api/menus', getAllMenus);
  router.get('/api/sousmenus', getAllSousMenus)
  router.get('/api/sousmenus/:id', getSousMenu)
  router.delete('/api/menus/:id',deleteMenu);
  router.get('/api/menu/:id', getMenu)
  router.put(
  '/api/menus/:id',
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "icone", maxCount: 1 },
  ]),
  updateMenu
);
router.get('/api/menuscateg/:id', getArticlesByMenuId);
router.get('/api/menusfrontend', getAllMenu)
};