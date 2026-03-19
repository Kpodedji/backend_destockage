"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.journalRoutes = void 0;
const auth_middleware_1 = require("../../../middlewares/auth.middleware");
const journal_controller_1 = require("../controller/journal.controller");
const journalRoutes = (router) => {
    router.get('/api/journalConnexions', (0, auth_middleware_1.checkPermission)('ListJournalConnexion'), journal_controller_1.getAllJournalConnexions);
    router.get('/api/journalOperations', (0, auth_middleware_1.checkPermission)('ListJournalOperation'), journal_controller_1.getAllJournalOperations);
};
exports.journalRoutes = journalRoutes;
