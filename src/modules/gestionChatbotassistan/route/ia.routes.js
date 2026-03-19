"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.iaRoutes = void 0;
const ia_controller_1 = require("../controller/ia.controller");
const iaRoutes = (app) => {
    app.post("/api/ia/chat", ia_controller_1.chat);
    app.post("/api/ia/rapport", ia_controller_1.rapport); // ← nouvelle route
};
exports.iaRoutes = iaRoutes;
