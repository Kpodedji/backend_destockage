import * as express from 'express';
import { isAuthenticatedOne } from '../../../middlewares/auth.middleware';
import { uploadDocument } from '../../../middlewares/upload.middleware';
import {
  createReservation,
  deleteReservation,
  getAllReservation,
  getAvailableSalles,
  getReservation,
  updateReservation,
  getMesReservations,
  validerReservation,
  rejeterReservation,
} from '../controller/reservation.controller';

export const ReservationRoute = (router: express.Router) => {
  router.get('/api/reservations',                getAllReservation);
  router.get('/api/Reservation/:id',             getReservation);
  router.get('/api/mes-reservations',            getMesReservations);

  router.post('/api/reserverunesalle',           uploadDocument, isAuthenticatedOne, createReservation);
  router.put('/api/Modifierlareservation/:id',   uploadDocument, updateReservation);
  router.delete('/api/supprimerreservation/:id', deleteReservation);
  router.post('/api/reservatiodisponible',       getAvailableSalles);

  // ✅ Valider / Rejeter
  router.put('/api/reservation/:id/valider',     isAuthenticatedOne, validerReservation);
  router.put('/api/reservation/:id/rejeter',     isAuthenticatedOne, rejeterReservation);
};