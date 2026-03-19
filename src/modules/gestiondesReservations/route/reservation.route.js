"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReservationRoute = void 0;
const auth_middleware_1 = require("../../../middlewares/auth.middleware");
const upload_middleware_1 = require("../../../middlewares/upload.middleware");
const reservation_controller_1 = require("../controller/reservation.controller");
const ReservationRoute = (router) => {
    router.get('/api/reservations', reservation_controller_1.getAllReservation);
    router.get('/api/Reservation/:id', reservation_controller_1.getReservation);
    router.get('/api/mes-reservations', reservation_controller_1.getMesReservations);
    router.post('/api/reserverunesalle', upload_middleware_1.uploadDocument, auth_middleware_1.isAuthenticatedOne, reservation_controller_1.createReservation);
    router.put('/api/Modifierlareservation/:id', upload_middleware_1.uploadDocument, reservation_controller_1.updateReservation);
    router.delete('/api/supprimerreservation/:id', reservation_controller_1.deleteReservation);
    router.post('/api/reservatiodisponible', reservation_controller_1.getAvailableSalles);
    // ✅ Valider / Rejeter
    router.put('/api/reservation/:id/valider', auth_middleware_1.isAuthenticatedOne, reservation_controller_1.validerReservation);
    router.put('/api/reservation/:id/rejeter', auth_middleware_1.isAuthenticatedOne, reservation_controller_1.rejeterReservation);
};
exports.ReservationRoute = ReservationRoute;
