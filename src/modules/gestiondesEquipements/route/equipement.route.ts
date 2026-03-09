import * as express from 'express';
import {
  createEquipement, deleteEquipement, getAllEquipement,
  getEquipement, updateEquipement,
  createTypeEquipement, getAllTypeEquipement,
  updateTypeEquipement, deleteTypeEquipement,
} from '../controller/equipement.controller';

export const EquipementRoute = (router: express.Router) => {

  // ── Équipements (association Salle ↔ TypeEquipement) ──
  router.get('/api/equipement',                   getAllEquipement);
  router.get('/api/equipements/:id',              getEquipement);
  router.post('/api/creerequipement',             createEquipement);
  router.put('/api/Modifierequipement/:id',       updateEquipement);
  router.delete('/api/supprimerequipement/:id',   deleteEquipement);

  // ── Types d'équipements ───────────────────────────────
  router.get('/api/typesequipements',               getAllTypeEquipement);
  router.post('/api/creertypeequipement',           createTypeEquipement);
  router.put('/api/modifiertypeequipement/:id',     updateTypeEquipement);
  router.delete('/api/supprimertypeequipement/:id', deleteTypeEquipement);
};