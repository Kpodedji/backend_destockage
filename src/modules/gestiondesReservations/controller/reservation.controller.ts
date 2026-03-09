import { Request, Response } from "express";
import { Brackets } from "typeorm";
import { validate } from "class-validator";
import * as path from "path";
import * as fs from "fs";

import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

import { Reservation } from "../entity/reservation";
import { Salle } from "../../gestiodesSalles/entity/salle";
import { Equipement } from "../../gestiondesEquipements/entity/equipement";

/* ======================================================
   1️⃣  GET SALLES DISPONIBLES
====================================================== */
export const getAvailableSalles = async (req: Request, res: Response) => {
  try {
    const { dateDebut, dateFin } = req.body;
    if (!dateDebut || !dateFin)
      return generateServerErrorCode(res, 400, null, "Les dates sont obligatoires.");
    if (new Date(dateDebut) >= new Date(dateFin))
      return generateServerErrorCode(res, 400, null, "La date de fin doit être supérieure à la date de début.");

    const salles = await myDataSource.getRepository(Salle).find();
    const reservations = await myDataSource.getRepository(Reservation)
      .createQueryBuilder("reservation")
      .where("reservation.deletedAt IS NULL")
      .andWhere("reservation.dateDebut < :dateFin", { dateFin })
      .andWhere("reservation.dateFin > :dateDebut", { dateDebut })
      .getMany();

    const sallesOccupees = reservations.map((r) => r.salleId);
    return success(res, 200, {
      disponibles: salles.filter((s) => !sallesOccupees.includes(s.id)),
      occupees:    salles.filter((s) =>  sallesOccupees.includes(s.id)),
    }, "Salles disponibles récupérées avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la récupération des salles disponibles.");
  }
};

/* ======================================================
   2️⃣  CREATE RESERVATION — ✅ MODIFIÉ : userId + document upload
====================================================== */
export const createReservation = async (req: Request, res: Response) => {
  try {
    const { salleId, dateDebut, dateFin, equipements, motif } = req.body;

    // ✅ userId depuis middleware isAuthenticatedOne
    const userId = req.body.userCreation || req.body.userId || null;

    // 🔍 DEBUG
    console.log('=== CREATE RESERVATION ===')
    console.log('req.body:', req.body)
    console.log('motif:', motif)
    console.log('salleId:', salleId)
    console.log('req.file:', (req as any).file)

    // ✅ MODIFIÉ : chemin du document uploadé (si multer est configuré)
    const documentPath = (req as any).file ? (req as any).file.filename : null;

    if (!salleId || !dateDebut || !dateFin)
      return generateServerErrorCode(res, 400, null, "La salle, la date de début et la date de fin sont obligatoires.");
    if (new Date(dateDebut) >= new Date(dateFin))
      return generateServerErrorCode(res, 400, null, "La date de fin doit être supérieure à la date de début.");

    const conflit = await myDataSource.getRepository(Reservation)
      .createQueryBuilder("reservation")
      .where("reservation.salleId = :salleId", { salleId })
      .andWhere("reservation.deletedAt IS NULL")
      .andWhere(":dateDebut < reservation.dateFin AND :dateFin > reservation.dateDebut", { dateDebut, dateFin })
      .getOne();

    if (conflit)
      return generateServerErrorCode(res, 409, null, "Cette salle est déjà réservée sur cette plage horaire.");

    const reservationRepo = myDataSource.getRepository(Reservation);
    const equipRepo       = myDataSource.getRepository(Equipement);

    // ✅ MODIFIÉ : userId + document + motif
    const reservation = new Reservation();
    reservation.salleId   = salleId;
    reservation.dateDebut = dateDebut;
    reservation.dateFin   = dateFin;
    reservation.userId    = userId;
    reservation.motif     = motif || null;
    reservation.document  = documentPath;

    if (Array.isArray(equipements) && equipements.length > 0)
      reservation.equipements = await equipRepo.findByIds(equipements);

    const errors = await validate(reservation);
    if (errors.length > 0)
      return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const savedReservation = await reservationRepo.save(reservation);
    return success(res, 201, savedReservation, "Réservation créée avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "La réservation n'a pas pu être créée.");
  }
};

/* ======================================================
   3️⃣  GET ALL RESERVATIONS
====================================================== */
export const getAllReservation = async (req: Request, res: Response) => {
  try {
    const { limit, startIndex, searchTerm, searchQueries } =
      paginationAndRechercheInit(req, Reservation);

    let query = myDataSource.getRepository(Reservation)
      .createQueryBuilder("reservation")
      .leftJoinAndSelect("reservation.salle", "salle")
      .leftJoinAndSelect("reservation.equipements", "equipement")
      // ✅ MODIFIÉ : jointure sur user pour avoir le nom de la personne
      .leftJoinAndMapOne(
        "reservation.user",
        "user",
        "user",
        "user.id = reservation.userId"
      )
      .where("reservation.deletedAt IS NULL");

    if (searchQueries.length > 0) {
      query.andWhere(new Brackets((qb) => {
        qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
      }));
    }

    query.orderBy("reservation.createdAt", "DESC")
    const [data, totalElements] = await query.skip(startIndex).take(limit).getManyAndCount();
    const totalPages = Math.ceil(totalElements / limit);
    return success(res, 200, { data, totalPages, totalElements, limit }, "Liste des réservations récupérée avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer les réservations.");
  }
};

/* ======================================================
   4️⃣  GET ONE RESERVATION
====================================================== */
export const getReservation = async (req: Request, res: Response) => {
  try {
    const reservation = await myDataSource.getRepository(Reservation)
      .createQueryBuilder("reservation")
      .leftJoinAndSelect("reservation.salle", "salle")
      .leftJoinAndSelect("reservation.equipements", "equipement")
      .where("reservation.id = :id", { id: parseInt(req.params.id) })
      .getOne();

    if (!reservation)
      return generateServerErrorCode(res, 404, null, "Réservation introuvable.");
    return success(res, 200, reservation, "Réservation trouvée.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer la réservation.");
  }
};

/* ======================================================
   5️⃣  UPDATE RESERVATION
====================================================== */
export const updateReservation = async (req: Request, res: Response) => {
  try {
    const reservation = await myDataSource.getRepository(Reservation)
      .findOneBy({ id: parseInt(req.params.id) });
    if (!reservation)
      return generateServerErrorCode(res, 404, null, "Réservation introuvable.");

    const { salleId, dateDebut, dateFin, motif } = req.body;

    console.log('=== UPDATE RESERVATION ===')
    console.log('req.body:', req.body)
    console.log('salleId:', salleId, 'dateDebut:', dateDebut, 'motif:', motif)

    if (salleId)   reservation.salleId   = Number(salleId);
    if (dateDebut) reservation.dateDebut = new Date(dateDebut) as any;
    if (dateFin)   reservation.dateFin   = new Date(dateFin) as any;
    if (motif !== undefined) reservation.motif = motif || null;

    // ✅ Nouveau document si uploadé
    const documentPath = (req as any).file ? (req as any).file.filename : null;
    if (documentPath) reservation.document = documentPath;

    const errors = await validate(reservation);
    if (errors.length > 0)
      return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const updatedReservation = await myDataSource.getRepository(Reservation).save(reservation);
    return success(res, 200, updatedReservation, "Réservation modifiée avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de modifier la réservation.");
  }
};

/* ======================================================
   6️⃣  DELETE RESERVATION (SOFT DELETE)
====================================================== */
export const deleteReservation = async (req: Request, res: Response) => {
  try {
    const reservation = await myDataSource.getRepository(Reservation)
      .findOneBy({ id: parseInt(req.params.id) });
    if (!reservation)
      return generateServerErrorCode(res, 404, null, "Réservation introuvable.");

    await myDataSource.getRepository(Reservation).softRemove(reservation);
    return success(res, 200, reservation, "Réservation supprimée avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de supprimer la réservation.");
  }
};