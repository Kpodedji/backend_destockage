import * as express from 'express';
import { createPartenaires,deletePartenaire,getAllPartenaires, getPartenaire, updatePartenaire,  } from '../controller/partenaire.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen, partenaireListen } from '../../../configs/uploads';

export  const PartenairesRoutes =  (router: express.Router) => {
  router.post('/api/partenaire', partenaireListen.fields([{ name: 'urlImage', maxCount: 1 }]),createPartenaires);
  router.get('/api/partenaires', getAllPartenaires);
  router.put('/api/partenaire/:id',partenaireListen.fields([{ name: 'urlImage', maxCount: 1 }]), updatePartenaire)
  router.delete('/api/partenaire/:id', deletePartenaire)
  router.get('/api/partenaires/:id', getPartenaire)
};