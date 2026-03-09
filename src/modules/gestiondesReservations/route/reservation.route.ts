import * as express from 'express';
import { isAuthenticatedOne } from '../../../middlewares/auth.middleware';
import { uploadDocument } from '../../../middlewares/upload.middleware';
import { createReservation, deleteReservation, getAllReservation, getAvailableSalles, getReservation, updateReservation } from '../controller/reservation.controller';

export const ReservationRoute = (router: express.Router) => {
  router.get('/api/reservations',                getAllReservation);
  router.get('/api/Reservation/:id',             getReservation);

  router.post('/api/reserverunesalle',           uploadDocument, isAuthenticatedOne, createReservation);

  // ✅ uploadDocument pour parser le FormData (fichier) ET le JSON
  router.put('/api/Modifierlareservation/:id',   uploadDocument, updateReservation);

  router.delete('/api/supprimerreservation/:id', deleteReservation);
  router.post('/api/reservatiodisponible',       getAvailableSalles);
};