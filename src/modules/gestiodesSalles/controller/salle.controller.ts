import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Salle } from "../entity/salle";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

/* ---------------------------------------------------------
   CREATE
--------------------------------------------------------- */
export const createSalle = async (req: Request, res: Response) => {
  try {
    const { nomsalle, niveau, nombreplace } = req.body;
    // ✅ On ne touche pas aux équipements ici — ils sont créés via /api/creerequipement

    const salle = myDataSource.getRepository(Salle).create({ nomsalle, niveau, nombreplace });

    const errors = await validate(salle);
    if (errors.length > 0)
      return generateServerErrorCode(res, 400, errors, validateMessage(errors));

    const savedSalle = await myDataSource.getRepository(Salle).save(salle);
    return success(res, 201, savedSalle, `La salle ${nomsalle} a bien été créée.`);

  } catch (error) {
    if (error instanceof ValidationError || (error as any).code === "ER_DUP_ENTRY")
      return generateServerErrorCode(res, 400, error, "Cette salle existe déjà");
    return generateServerErrorCode(res, 500, error, "La salle n'a pas pu être ajoutée.");
  }
};

/* ---------------------------------------------------------
   GET ALL — ✅ avec relation equipements + typeEquipement
--------------------------------------------------------- */
export const getAllSalle = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Salle);

  try {
    let query = myDataSource.getRepository(Salle)
      .createQueryBuilder("salle")
      .leftJoinAndSelect("salle.equipements", "equipement")
      .leftJoinAndSelect("equipement.typeEquipement", "typeEquipement")
      .where("salle.deletedAt IS NULL");

    if (searchQueries.length > 0) {
      query.andWhere(new Brackets(qb => {
        qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
      }));
    }

    query.orderBy("salle.createdAt", "DESC")
    const [data, totalElements] = await query.skip(startIndex).take(limit).getManyAndCount();
    const totalPages = Math.ceil(totalElements / limit);
    return success(res, 200, { data, totalPages, totalElements, limit }, "La liste des salles a bien été récupérée.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer les salles.");
  }
};

/* ---------------------------------------------------------
   GET ONE — ✅ avec relation equipements + typeEquipement
--------------------------------------------------------- */
export const getSalle = async (req: Request, res: Response) => {
  try {
    const salle = await myDataSource.getRepository(Salle)
      .createQueryBuilder("salle")
      .leftJoinAndSelect("salle.equipements", "equipement")
      .leftJoinAndSelect("equipement.typeEquipement", "typeEquipement")
      .where("salle.id = :id", { id: parseInt(req.params.id) })
      .getOne();

    if (!salle) return generateServerErrorCode(res, 400, null, "La salle demandée n'existe pas.");
    return success(res, 200, salle, "La salle a bien été trouvée.");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer la salle.");
  }
};

/* ---------------------------------------------------------
   UPDATE — ✅ ne touche pas aux équipements (gérés séparément)
--------------------------------------------------------- */
export const updateSalle = async (req: Request, res: Response) => {
  const salle = await myDataSource.getRepository(Salle).findOneBy({ id: parseInt(req.params.id) });
  if (!salle) return generateServerErrorCode(res, 400, null, "La salle n'existe pas.");

  const { nomsalle, niveau, nombreplace } = req.body;
  salle.nomsalle    = nomsalle    ?? salle.nomsalle;
  salle.niveau      = niveau      ?? salle.niveau;
  salle.nombreplace = nombreplace ?? salle.nombreplace;

  const errors = await validate(salle);
  if (errors.length > 0) return generateServerErrorCode(res, 400, errors, validateMessage(errors));

  await myDataSource.getRepository(Salle).save(salle)
    .then(s => success(res, 200, s, `La salle ${s.nomsalle} a bien été modifiée.`))
    .catch(error => {
      if (error instanceof ValidationError || (error as any).code === "ER_DUP_ENTRY")
        return generateServerErrorCode(res, 400, error, "Cette salle existe déjà");
      return generateServerErrorCode(res, 500, error, "Impossible de modifier la salle.");
    });
};

/* ---------------------------------------------------------
   DELETE (soft delete) — supprime équipements en cascade
--------------------------------------------------------- */
export const deleteSalle = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const salle = await myDataSource.getRepository(Salle).findOneBy({ id });
    if (!salle) return generateServerErrorCode(res, 400, null, "La salle demandée n'existe pas.");

    // ✅ Supprimer les équipements liés avant la salle
    const { Equipement } = await import("../../gestiondesEquipements/entity/equipement");
    const equipements = await myDataSource.getRepository(Equipement).findBy({ salleId: id });
    if (equipements.length > 0) {
      await myDataSource.getRepository(Equipement).softRemove(equipements);
    }

    // ✅ Vérifier s'il reste d'autres relations bloquantes (réservations)
    const resultat = await checkRelationsOneToMany("Salle", id);
    if (resultat) return generateServerErrorCode(res, 400, null, "Cette salle est liée à des réservations. Supprimez d'abord les réservations associées.");

    await myDataSource.getRepository(Salle).softRemove(salle);
    return success(res, 200, salle, `La salle ${salle.nomsalle} a bien été supprimée.`);
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de supprimer la salle.");
  }
};

/* ---------------------------------------------------------
   GET SALLES LIBRES
--------------------------------------------------------- */
export const getSallesLibres = async (req: Request, res: Response) => {
  const { dateDebut, dateFin } = req.query;
  if (!dateDebut || !dateFin)
    return generateServerErrorCode(res, 400, null, "Veuillez fournir dateDebut et dateFin");
  try {
    const salles = await myDataSource.getRepository(Salle)
      .createQueryBuilder("salle")
      .leftJoin("salle.reservations", "reservation")
      .where("salle.deletedAt IS NULL")
      .andWhere(`reservation.id IS NULL OR NOT (reservation.dateDebut <= :dateFin AND reservation.dateFin >= :dateDebut)`, { dateDebut, dateFin })
      .getMany();
    return success(res, 200, salles, "Liste des salles libres récupérée avec succès");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Impossible de récupérer les salles libres.");
  }
};