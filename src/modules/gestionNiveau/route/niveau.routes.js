"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.niveauRoutes = void 0;
const niveau_controller_1 = require("../controller/niveau.controller");
const niveauRoutes = (app) => {
    app.get("/api/niveaux", niveau_controller_1.getAllNiveaux);
    app.post("/api/niveaux", niveau_controller_1.createNiveau);
    app.delete("/api/niveaux/:id", niveau_controller_1.deleteNiveau);
};
exports.niveauRoutes = niveauRoutes;
