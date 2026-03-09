import * as express from 'express';
import { createSalle, deleteSalle, getAllSalle, getSalle, updateSalle } from '../controller/salle.controller';

export const salleRoute = (router: express.Router) => {
  router.get('/api/salles',              getAllSalle);
  router.post('/api/creersalle',         createSalle);
  router.get('/api/salles/:id',          getSalle);       // ✅ /:id ajouté
  router.put('/api/Modifiersalle/:id',   updateSalle);    // ✅ /:id ajouté
  router.delete('/api/supprimersalle/:id', deleteSalle);  // ✅ /:id ajouté
};

