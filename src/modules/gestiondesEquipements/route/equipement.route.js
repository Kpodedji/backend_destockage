"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EquipementRoute = void 0;
const equipement_controller_1 = require("../controller/equipement.controller");
const EquipementRoute = (router) => {
    // ── Équipements (association Salle ↔ TypeEquipement) ──
    router.get('/api/equipement', equipement_controller_1.getAllEquipement);
    router.get('/api/equipements/:id', equipement_controller_1.getEquipement);
    router.post('/api/creerequipement', equipement_controller_1.createEquipement);
    router.put('/api/Modifierequipement/:id', equipement_controller_1.updateEquipement);
    router.delete('/api/supprimerequipement/:id', equipement_controller_1.deleteEquipement);
    // ── Types d'équipements ───────────────────────────────
    router.get('/api/typesequipements', equipement_controller_1.getAllTypeEquipement);
    router.post('/api/creertypeequipement', equipement_controller_1.createTypeEquipement);
    router.put('/api/modifiertypeequipement/:id', equipement_controller_1.updateTypeEquipement);
    router.delete('/api/supprimertypeequipement/:id', equipement_controller_1.deleteTypeEquipement);
};
exports.EquipementRoute = EquipementRoute;
