"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSallesLibres = exports.deleteSalle = exports.updateSalle = exports.getSalle = exports.getAllSalle = exports.createSalle = void 0;
const data_source_1 = require("../../../configs/data-source");
const response_1 = require("../../../configs/response");
const class_validator_1 = require("class-validator");
const typeorm_1 = require("typeorm");
const checkRelationsOneToManyBeforDelete_1 = require("../../../configs/checkRelationsOneToManyBeforDelete");
const salle_1 = require("../entity/salle");
const paginationAndRechercheInit_1 = require("../../../configs/paginationAndRechercheInit");
/* ---------------------------------------------------------
   CREATE
--------------------------------------------------------- */
const createSalle = async (req, res) => {
    try {
        const { nomsalle, niveau, nombreplace } = req.body;
        // ✅ On ne touche pas aux équipements ici — ils sont créés via /api/creerequipement
        const salle = data_source_1.myDataSource.getRepository(salle_1.Salle).create({ nomsalle, niveau, nombreplace });
        const errors = await (0, class_validator_1.validate)(salle);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const savedSalle = await data_source_1.myDataSource.getRepository(salle_1.Salle).save(salle);
        return (0, response_1.success)(res, 201, savedSalle, `La salle ${nomsalle} a bien été créée.`);
    }
    catch (error) {
        if (error instanceof class_validator_1.ValidationError || error.code === "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Cette salle existe déjà");
        return (0, response_1.generateServerErrorCode)(res, 500, error, "La salle n'a pas pu être ajoutée.");
    }
};
exports.createSalle = createSalle;
/* ---------------------------------------------------------
   GET ALL — ✅ avec relation equipements + typeEquipement
--------------------------------------------------------- */
const getAllSalle = async (req, res) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, salle_1.Salle);
    try {
        let query = data_source_1.myDataSource.getRepository(salle_1.Salle)
            .createQueryBuilder("salle")
            .leftJoinAndSelect("salle.equipements", "equipement")
            .leftJoinAndSelect("equipement.typeEquipement", "typeEquipement")
            .where("salle.deletedAt IS NULL");
        if (searchQueries.length > 0) {
            query.andWhere(new typeorm_1.Brackets(qb => {
                qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
            }));
        }
        query.orderBy("salle.createdAt", "DESC");
        const [data, totalElements] = await query.skip(startIndex).take(limit).getManyAndCount();
        const totalPages = Math.ceil(totalElements / limit);
        return (0, response_1.success)(res, 200, { data, totalPages, totalElements, limit }, "La liste des salles a bien été récupérée.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer les salles.");
    }
};
exports.getAllSalle = getAllSalle;
/* ---------------------------------------------------------
   GET ONE — ✅ avec relation equipements + typeEquipement
--------------------------------------------------------- */
const getSalle = async (req, res) => {
    try {
        const salle = await data_source_1.myDataSource.getRepository(salle_1.Salle)
            .createQueryBuilder("salle")
            .leftJoinAndSelect("salle.equipements", "equipement")
            .leftJoinAndSelect("equipement.typeEquipement", "typeEquipement")
            .where("salle.id = :id", { id: parseInt(req.params.id) })
            .getOne();
        if (!salle)
            return (0, response_1.generateServerErrorCode)(res, 400, null, "La salle demandée n'existe pas.");
        return (0, response_1.success)(res, 200, salle, "La salle a bien été trouvée.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer la salle.");
    }
};
exports.getSalle = getSalle;
/* ---------------------------------------------------------
   UPDATE — ✅ ne touche pas aux équipements (gérés séparément)
--------------------------------------------------------- */
const updateSalle = async (req, res) => {
    const salle = await data_source_1.myDataSource.getRepository(salle_1.Salle).findOneBy({ id: parseInt(req.params.id) });
    if (!salle)
        return (0, response_1.generateServerErrorCode)(res, 400, null, "La salle n'existe pas.");
    const { nomsalle, niveau, nombreplace } = req.body;
    salle.nomsalle = nomsalle ?? salle.nomsalle;
    salle.niveau = niveau ?? salle.niveau;
    salle.nombreplace = nombreplace ?? salle.nombreplace;
    const errors = await (0, class_validator_1.validate)(salle);
    if (errors.length > 0)
        return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
    await data_source_1.myDataSource.getRepository(salle_1.Salle).save(salle)
        .then(s => (0, response_1.success)(res, 200, s, `La salle ${s.nomsalle} a bien été modifiée.`))
        .catch(error => {
        if (error instanceof class_validator_1.ValidationError || error.code === "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Cette salle existe déjà");
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de modifier la salle.");
    });
};
exports.updateSalle = updateSalle;
/* ---------------------------------------------------------
   DELETE (soft delete) — supprime équipements en cascade
--------------------------------------------------------- */
const deleteSalle = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const salle = await data_source_1.myDataSource.getRepository(salle_1.Salle).findOneBy({ id });
        if (!salle)
            return (0, response_1.generateServerErrorCode)(res, 400, null, "La salle demandée n'existe pas.");
        // ✅ Supprimer les équipements liés avant la salle
        const { Equipement } = await Promise.resolve().then(() => __importStar(require("../../gestiondesEquipements/entity/equipement")));
        const equipements = await data_source_1.myDataSource.getRepository(Equipement).findBy({ salleId: id });
        if (equipements.length > 0) {
            await data_source_1.myDataSource.getRepository(Equipement).softRemove(equipements);
        }
        // ✅ Vérifier s'il reste d'autres relations bloquantes (réservations)
        const resultat = await (0, checkRelationsOneToManyBeforDelete_1.checkRelationsOneToMany)("Salle", id);
        if (resultat)
            return (0, response_1.generateServerErrorCode)(res, 400, null, "Cette salle est liée à des réservations. Supprimez d'abord les réservations associées.");
        await data_source_1.myDataSource.getRepository(salle_1.Salle).softRemove(salle);
        return (0, response_1.success)(res, 200, salle, `La salle ${salle.nomsalle} a bien été supprimée.`);
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de supprimer la salle.");
    }
};
exports.deleteSalle = deleteSalle;
/* ---------------------------------------------------------
   GET SALLES LIBRES
--------------------------------------------------------- */
const getSallesLibres = async (req, res) => {
    const { dateDebut, dateFin } = req.query;
    if (!dateDebut || !dateFin)
        return (0, response_1.generateServerErrorCode)(res, 400, null, "Veuillez fournir dateDebut et dateFin");
    try {
        const salles = await data_source_1.myDataSource.getRepository(salle_1.Salle)
            .createQueryBuilder("salle")
            .leftJoin("salle.reservations", "reservation")
            .where("salle.deletedAt IS NULL")
            .andWhere(`reservation.id IS NULL OR NOT (reservation.dateDebut <= :dateFin AND reservation.dateFin >= :dateDebut)`, { dateDebut, dateFin })
            .getMany();
        return (0, response_1.success)(res, 200, salles, "Liste des salles libres récupérée avec succès");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer les salles libres.");
    }
};
exports.getSallesLibres = getSallesLibres;
