import { Request, Response } from "express";
import { Brackets } from "typeorm";
import { validate, ValidationError } from "class-validator";

import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

import { Equipement, TypeEquipement } from "../entity/equipement";
import { Salle } from "../../gestiodesSalles/entity/salle";

/* ======================================================
   TYPES D'ÉQUIPEMENTS
====================================================== */
export const createTypeEquipement = async (req: Request, res: Response) => {
  try {
    const { nom } = req.body;
    if (!nom) return generateServerErrorCode(res, 400, null, "Le nom est obligatoire.");

    const typeEq = myDataSource.getRepository(TypeEquipement).create({ nom });
    const errors = await validate(typeEq);
    if (errors.length > 0) return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const saved = await myDataSource.getRepository(TypeEquipement).save(typeEq);
    return success(res, 201, saved, "Type d'équipement créé avec succès.");
  } catch (error: any) {
    if (error.code === "ER_DUP_ENTRY") return generateServerErrorCode(res, 400, error, "Ce type existe déjà.");
    return generateServerErrorCode(res, 500, error, "Impossible de créer le type.");
  }
};

export const getAllTypeEquipement = async (req: Request, res: Response) => {
  try {
    const { limit, startIndex } = paginationAndRechercheInit(req, TypeEquipement);
    const [data, totalElements] = await myDataSource.getRepository(TypeEquipement)
      .createQueryBuilder("t")
      .where("t.deletedAt IS NULL")
      .orderBy("t.nom", "ASC")
      .skip(startIndex).take(limit)
      .getManyAndCount();

    return success(res, 200, { data, totalPages: Math.ceil(totalElements / limit), totalElements, limit },
      "Types récupérés avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer les types.");
  }
};

export const updateTypeEquipement = async (req: Request, res: Response) => {
  try {
    const typeEq = await myDataSource.getRepository(TypeEquipement).findOneBy({ id: parseInt(req.params.id) });
    if (!typeEq) return generateServerErrorCode(res, 404, null, "Type introuvable.");

    myDataSource.getRepository(TypeEquipement).merge(typeEq, req.body);
    const errors = await validate(typeEq);
    if (errors.length > 0) return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const updated = await myDataSource.getRepository(TypeEquipement).save(typeEq);
    return success(res, 200, updated, "Type modifié avec succès.");
  } catch (error: any) {
    if (error.code === "ER_DUP_ENTRY") return generateServerErrorCode(res, 400, error, "Ce nom existe déjà.");
    return generateServerErrorCode(res, 500, error, "Impossible de modifier le type.");
  }
};

export const deleteTypeEquipement = async (req: Request, res: Response) => {
  try {
    const typeEq = await myDataSource.getRepository(TypeEquipement).findOneBy({ id: parseInt(req.params.id) });
    if (!typeEq) return generateServerErrorCode(res, 404, null, "Type introuvable.");
    await myDataSource.getRepository(TypeEquipement).softRemove(typeEq);
    return success(res, 200, typeEq, "Type supprimé avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de supprimer le type.");
  }
};

/* ======================================================
   EQUIPEMENTS (association Salle ↔ TypeEquipement)
====================================================== */
export const createEquipement = async (req: Request, res: Response) => {
  try {
    const { typeEquipementId, salleId, quantite, etat } = req.body;

    // ✅ MODIFIÉ : salleId est optionnel — un équipement peut exister sans salle
    if (!typeEquipementId) {
      return generateServerErrorCode(res, 400, null, "Le type d'équipement est obligatoire.");
    }

    const typeEq = await myDataSource.getRepository(TypeEquipement).findOneBy({ id: typeEquipementId });
    if (!typeEq) return generateServerErrorCode(res, 404, null, "Type d'équipement introuvable.");

    // ✅ MODIFIÉ : salle optionnelle
    let salle = null;
    if (salleId) {
      salle = await myDataSource.getRepository(Salle).findOneBy({ id: salleId });
      if (!salle) return generateServerErrorCode(res, 404, null, "Salle introuvable.");
    }

    // ✅ Si association existe déjà → incrémenter la quantité
    // ✅ MODIFIÉ : vérifie duplicate seulement si salleId est fourni
    const existing = salleId ? await myDataSource.getRepository(Equipement)
      .findOne({ where: { typeEquipementId, salleId } }) : null;

    if (existing) {
      existing.quantite += quantite || 1;
      if (etat) existing.etat = etat;
      const updated = await myDataSource.getRepository(Equipement).save(existing);
      return success(res, 200, updated, "Quantité mise à jour.");
    }

    const eq = myDataSource.getRepository(Equipement).create({
      typeEquipementId, salleId,
      quantite: quantite || 1,
      etat: etat || "fonctionnel",
    });

    const errors = await validate(eq);
    if (errors.length > 0) return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const saved = await myDataSource.getRepository(Equipement).save(eq);
    return success(res, 201, saved, "Équipement créé avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "L'équipement n'a pas pu être créé.");
  }
};

export const getAllEquipement = async (req: Request, res: Response) => {
  try {
    const { limit, startIndex } = paginationAndRechercheInit(req, Equipement);

    const [data, totalElements] = await myDataSource.getRepository(Equipement)
      .createQueryBuilder("eq")
      .leftJoinAndSelect("eq.typeEquipement", "typeEquipement")
      .leftJoinAndSelect("eq.salle", "salle")
      .where("eq.deletedAt IS NULL")
      .skip(startIndex).take(limit)
      .getManyAndCount();

    return success(res, 200, { data, totalPages: Math.ceil(totalElements / limit), totalElements, limit },
      "Liste des équipements récupérée avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer les équipements.");
  }
};

export const getEquipement = async (req: Request, res: Response) => {
  try {
    const eq = await myDataSource.getRepository(Equipement)
      .createQueryBuilder("eq")
      .leftJoinAndSelect("eq.typeEquipement", "typeEquipement")
      .leftJoinAndSelect("eq.salle", "salle")
      .where("eq.id = :id", { id: parseInt(req.params.id) })
      .getOne();

    if (!eq) return generateServerErrorCode(res, 404, null, "Équipement introuvable.");
    return success(res, 200, eq, "Équipement trouvé.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer l'équipement.");
  }
};

export const updateEquipement = async (req: Request, res: Response) => {
  try {
    const eq = await myDataSource.getRepository(Equipement).findOneBy({ id: parseInt(req.params.id) });
    if (!eq) return generateServerErrorCode(res, 404, null, "Équipement introuvable.");

    myDataSource.getRepository(Equipement).merge(eq, req.body);
    const errors = await validate(eq);
    if (errors.length > 0) return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const updated = await myDataSource.getRepository(Equipement).save(eq);
    return success(res, 200, updated, "Équipement modifié avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de modifier l'équipement.");
  }
};

export const deleteEquipement = async (req: Request, res: Response) => {
  try {
    const eq = await myDataSource.getRepository(Equipement).findOneBy({ id: parseInt(req.params.id) });
    if (!eq) return generateServerErrorCode(res, 404, null, "Équipement introuvable.");
    await myDataSource.getRepository(Equipement).softRemove(eq);
    return success(res, 200, eq, "Équipement supprimé avec succès.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de supprimer l'équipement.");
  }
};