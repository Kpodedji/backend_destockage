"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.salleRoute = void 0;
const salle_controller_1 = require("../controller/salle.controller");
const salleRoute = (router) => {
    router.get('/api/salles', salle_controller_1.getAllSalle);
    router.post('/api/creersalle', salle_controller_1.createSalle);
    router.get('/api/salles/:id', salle_controller_1.getSalle); // ✅ /:id ajouté
    router.put('/api/Modifiersalle/:id', salle_controller_1.updateSalle); // ✅ /:id ajouté
    router.delete('/api/supprimersalle/:id', salle_controller_1.deleteSalle); // ✅ /:id ajouté
};
exports.salleRoute = salleRoute;
