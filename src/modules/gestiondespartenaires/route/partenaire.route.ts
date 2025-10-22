import * as express from 'express';
import { createPartenaires,getAllPartenaires,  } from '../controller/partenaire.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const PartenairesRoutes =  (router: express.Router) => {
  router.post('/api/partenaire', createPartenaires);
  router.get('/api/partenaires', getAllPartenaires);
  
};