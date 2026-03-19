"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejeterReservation = exports.validerReservation = exports.getMesReservations = exports.deleteReservation = exports.updateReservation = exports.getReservation = exports.getAllReservation = exports.createReservation = exports.getAvailableSalles = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const data_source_1 = require("../../../configs/data-source");
const response_1 = require("../../../configs/response");
const paginationAndRechercheInit_1 = require("../../../configs/paginationAndRechercheInit");
const reservation_1 = require("../entity/reservation");
const salle_1 = require("../../gestiodesSalles/entity/salle");
const equipement_1 = require("../../gestiondesEquipements/entity/equipement");
/* ======================================================
   1️⃣  GET SALLES DISPONIBLES
====================================================== */
const getAvailableSalles = async (req, res) => {
    try {
        const { dateDebut, dateFin } = req.body;
        if (!dateDebut || !dateFin)
            return (0, response_1.generateServerErrorCode)(res, 400, null, "Les dates sont obligatoires.");
        if (new Date(dateDebut) >= new Date(dateFin))
            return (0, response_1.generateServerErrorCode)(res, 400, null, "La date de fin doit être supérieure à la date de début.");
        const salles = await data_source_1.myDataSource.getRepository(salle_1.Salle).find();
        const reservations = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .createQueryBuilder("reservation")
            .where("reservation.deletedAt IS NULL")
            .andWhere("reservation.dateDebut < :dateFin", { dateFin })
            .andWhere("reservation.dateFin > :dateDebut", { dateDebut })
            .getMany();
        const sallesOccupees = reservations.map((r) => r.salleId);
        return (0, response_1.success)(res, 200, {
            disponibles: salles.filter((s) => !sallesOccupees.includes(s.id)),
            occupees: salles.filter((s) => sallesOccupees.includes(s.id)),
        }, "Salles disponibles récupérées avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la récupération des salles disponibles.");
    }
};
exports.getAvailableSalles = getAvailableSalles;
/* ======================================================
   2️⃣  CREATE RESERVATION
====================================================== */
const createReservation = async (req, res) => {
    try {
        const { salleId, dateDebut, dateFin, equipements, motif } = req.body;
        const userId = req.body.userCreation || req.body.userId || null;
        console.log('=== CREATE RESERVATION ===');
        console.log('req.body:', req.body);
        console.log('motif:', motif);
        console.log('salleId:', salleId);
        console.log('req.file:', req.file);
        const documentPath = req.file ? req.file.filename : null;
        if (!salleId || !dateDebut || !dateFin)
            return (0, response_1.generateServerErrorCode)(res, 400, null, "La salle, la date de début et la date de fin sont obligatoires.");
        if (new Date(dateDebut) >= new Date(dateFin))
            return (0, response_1.generateServerErrorCode)(res, 400, null, "La date de fin doit être supérieure à la date de début.");
        const conflit = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .createQueryBuilder("reservation")
            .where("reservation.salleId = :salleId", { salleId })
            .andWhere("reservation.deletedAt IS NULL")
            .andWhere(":dateDebut < reservation.dateFin AND :dateFin > reservation.dateDebut", { dateDebut, dateFin })
            .getOne();
        if (conflit)
            return (0, response_1.generateServerErrorCode)(res, 409, null, "Cette salle est déjà réservée sur cette plage horaire.");
        const reservationRepo = data_source_1.myDataSource.getRepository(reservation_1.Reservation);
        const equipRepo = data_source_1.myDataSource.getRepository(equipement_1.Equipement);
        const reservation = new reservation_1.Reservation();
        reservation.salleId = salleId;
        reservation.dateDebut = dateDebut;
        reservation.dateFin = dateFin;
        reservation.userId = userId;
        reservation.motif = motif || null;
        reservation.document = documentPath;
        if (Array.isArray(equipements) && equipements.length > 0)
            reservation.equipements = await equipRepo.findByIds(equipements);
        const errors = await (0, class_validator_1.validate)(reservation);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const savedReservation = await reservationRepo.save(reservation);
        return (0, response_1.success)(res, 201, savedReservation, "Réservation créée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "La réservation n'a pas pu être créée.");
    }
};
exports.createReservation = createReservation;
/* ======================================================
   3️⃣  GET ALL RESERVATIONS
====================================================== */
const getAllReservation = async (req, res) => {
    const uneMinuteAvant = new Date(Date.now() - 60 * 1000);
    await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
        .createQueryBuilder()
        .softDelete()
        .where("dateFin < :uneMinuteAvant", { uneMinuteAvant })
        .andWhere("deletedAt IS NULL")
        .execute();
    try {
        const { limit, startIndex, searchTerm, searchQueries } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, reservation_1.Reservation);
        let query = data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .createQueryBuilder("reservation")
            .leftJoinAndSelect("reservation.salle", "salle")
            .leftJoinAndSelect("reservation.equipements", "equipement")
            .leftJoinAndMapOne("reservation.user", "user", "user", "user.id = reservation.userId")
            .where("reservation.deletedAt IS NULL");
        if (searchQueries.length > 0) {
            query.andWhere(new typeorm_1.Brackets((qb) => {
                qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
            }));
        }
        query.orderBy("reservation.createdAt", "DESC");
        const [data, totalElements] = await query.skip(startIndex).take(limit).getManyAndCount();
        const totalPages = Math.ceil(totalElements / limit);
        return (0, response_1.success)(res, 200, { data, totalPages, totalElements, limit }, "Liste des réservations récupérée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer les réservations.");
    }
};
exports.getAllReservation = getAllReservation;
/* ======================================================
   4️⃣  GET ONE RESERVATION
====================================================== */
const getReservation = async (req, res) => {
    try {
        const reservation = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .createQueryBuilder("reservation")
            .leftJoinAndSelect("reservation.salle", "salle")
            .leftJoinAndSelect("reservation.equipements", "equipement")
            .where("reservation.id = :id", { id: parseInt(req.params.id) })
            .getOne();
        if (!reservation)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Réservation introuvable.");
        return (0, response_1.success)(res, 200, reservation, "Réservation trouvée.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer la réservation.");
    }
};
exports.getReservation = getReservation;
/* ======================================================
   5️⃣  UPDATE RESERVATION
====================================================== */
const updateReservation = async (req, res) => {
    try {
        const reservation = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .findOneBy({ id: parseInt(req.params.id) });
        if (!reservation)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Réservation introuvable.");
        const { salleId, dateDebut, dateFin, motif } = req.body;
        console.log('=== UPDATE RESERVATION ===');
        console.log('req.body:', req.body);
        console.log('salleId:', salleId, 'dateDebut:', dateDebut, 'motif:', motif);
        if (salleId)
            reservation.salleId = Number(salleId);
        if (dateDebut)
            reservation.dateDebut = new Date(dateDebut);
        if (dateFin)
            reservation.dateFin = new Date(dateFin);
        if (motif !== undefined)
            reservation.motif = motif || null;
        const documentPath = req.file ? req.file.filename : null;
        if (documentPath)
            reservation.document = documentPath;
        const errors = await (0, class_validator_1.validate)(reservation);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const updatedReservation = await data_source_1.myDataSource.getRepository(reservation_1.Reservation).save(reservation);
        return (0, response_1.success)(res, 200, updatedReservation, "Réservation modifiée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de modifier la réservation.");
    }
};
exports.updateReservation = updateReservation;
/* ======================================================
   6️⃣  DELETE RESERVATION (SOFT DELETE)
====================================================== */
const deleteReservation = async (req, res) => {
    try {
        const reservation = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .findOneBy({ id: parseInt(req.params.id) });
        if (!reservation)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Réservation introuvable.");
        await data_source_1.myDataSource.getRepository(reservation_1.Reservation).softRemove(reservation);
        return (0, response_1.success)(res, 200, reservation, "Réservation supprimée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de supprimer la réservation.");
    }
};
exports.deleteReservation = deleteReservation;
/* ======================================================
   7️⃣  MES RESERVATIONS (utilisateur connecté)
====================================================== */
const getMesReservations = async (req, res) => {
    try {
        // Décoder le token directement (GET n'a pas de body)
        const authHeader = req.headers.authorization;
        if (!authHeader)
            return (0, response_1.generateServerErrorCode)(res, 401, null, "Token manquant.");
        const Jwt = require('jsonwebtoken');
        const token = authHeader.split(' ')[1];
        const decoded = Jwt.verify(token, 'Romas@2023');
        const userId = decoded.userId;
        console.log('=== MES RESERVATIONS === userId:', userId);
        if (!userId)
            return (0, response_1.generateServerErrorCode)(res, 401, null, "Utilisateur non authentifié.");
        const reservations = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .createQueryBuilder("reservation")
            .leftJoinAndSelect("reservation.salle", "salle")
            .where("reservation.userId = :userId", { userId })
            .andWhere("reservation.deletedAt IS NULL")
            .orderBy("reservation.createdAt", "DESC")
            .getMany();
        return (0, response_1.success)(res, 200, reservations, "Mes réservations récupérées avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer vos réservations.");
    }
};
exports.getMesReservations = getMesReservations;
/* ======================================================
   8️⃣  VALIDER RESERVATION
====================================================== */
const validerReservation = async (req, res) => {
    try {
        const reservation = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .findOneBy({ id: parseInt(req.params.id) });
        if (!reservation)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Réservation introuvable.");
        reservation.validation = 'validee';
        await data_source_1.myDataSource.getRepository(reservation_1.Reservation).save(reservation);
        return (0, response_1.success)(res, 200, reservation, "Réservation validée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de valider la réservation.");
    }
};
exports.validerReservation = validerReservation;
/* ======================================================
   9️⃣  REJETER RESERVATION
====================================================== */
const rejeterReservation = async (req, res) => {
    try {
        const reservation = await data_source_1.myDataSource.getRepository(reservation_1.Reservation)
            .findOneBy({ id: parseInt(req.params.id) });
        if (!reservation)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Réservation introuvable.");
        reservation.validation = 'rejetee';
        await data_source_1.myDataSource.getRepository(reservation_1.Reservation).save(reservation);
        return (0, response_1.success)(res, 200, reservation, "Réservation rejetée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de rejeter la réservation.");
    }
};
exports.rejeterReservation = rejeterReservation;
