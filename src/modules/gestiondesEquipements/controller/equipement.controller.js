"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEquipement = exports.updateEquipement = exports.getEquipement = exports.getAllEquipement = exports.createEquipement = exports.deleteTypeEquipement = exports.updateTypeEquipement = exports.getAllTypeEquipement = exports.createTypeEquipement = void 0;
const class_validator_1 = require("class-validator");
const data_source_1 = require("../../../configs/data-source");
const response_1 = require("../../../configs/response");
const paginationAndRechercheInit_1 = require("../../../configs/paginationAndRechercheInit");
const equipement_1 = require("../entity/equipement");
const salle_1 = require("../../gestiodesSalles/entity/salle");
/* ======================================================
   TYPES D'ÉQUIPEMENTS
====================================================== */
const createTypeEquipement = async (req, res) => {
    try {
        const { nom } = req.body;
        if (!nom)
            return (0, response_1.generateServerErrorCode)(res, 400, null, "Le nom est obligatoire.");
        const typeEq = data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).create({ nom });
        const errors = await (0, class_validator_1.validate)(typeEq);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const saved = await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).save(typeEq);
        return (0, response_1.success)(res, 201, saved, "Type d'équipement créé avec succès.");
    }
    catch (error) {
        if (error.code === "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Ce type existe déjà.");
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de créer le type.");
    }
};
exports.createTypeEquipement = createTypeEquipement;
const getAllTypeEquipement = async (req, res) => {
    try {
        const { limit, startIndex } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, equipement_1.TypeEquipement);
        const [data, totalElements] = await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement)
            .createQueryBuilder("t")
            .where("t.deletedAt IS NULL")
            .orderBy("t.nom", "ASC")
            .skip(startIndex).take(limit)
            .getManyAndCount();
        return (0, response_1.success)(res, 200, { data, totalPages: Math.ceil(totalElements / limit), totalElements, limit }, "Types récupérés avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer les types.");
    }
};
exports.getAllTypeEquipement = getAllTypeEquipement;
const updateTypeEquipement = async (req, res) => {
    try {
        const typeEq = await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).findOneBy({ id: parseInt(req.params.id) });
        if (!typeEq)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Type introuvable.");
        data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).merge(typeEq, req.body);
        const errors = await (0, class_validator_1.validate)(typeEq);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const updated = await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).save(typeEq);
        return (0, response_1.success)(res, 200, updated, "Type modifié avec succès.");
    }
    catch (error) {
        if (error.code === "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Ce nom existe déjà.");
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de modifier le type.");
    }
};
exports.updateTypeEquipement = updateTypeEquipement;
const deleteTypeEquipement = async (req, res) => {
    try {
        const typeEq = await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).findOneBy({ id: parseInt(req.params.id) });
        if (!typeEq)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Type introuvable.");
        await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).softRemove(typeEq);
        return (0, response_1.success)(res, 200, typeEq, "Type supprimé avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de supprimer le type.");
    }
};
exports.deleteTypeEquipement = deleteTypeEquipement;
/* ======================================================
   EQUIPEMENTS (association Salle ↔ TypeEquipement)
====================================================== */
const createEquipement = async (req, res) => {
    try {
        const { typeEquipementId, salleId, quantite, etat } = req.body;
        // ✅ MODIFIÉ : salleId est optionnel — un équipement peut exister sans salle
        if (!typeEquipementId) {
            return (0, response_1.generateServerErrorCode)(res, 400, null, "Le type d'équipement est obligatoire.");
        }
        const typeEq = await data_source_1.myDataSource.getRepository(equipement_1.TypeEquipement).findOneBy({ id: typeEquipementId });
        if (!typeEq)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Type d'équipement introuvable.");
        // ✅ MODIFIÉ : salle optionnelle
        let salle = null;
        if (salleId) {
            salle = await data_source_1.myDataSource.getRepository(salle_1.Salle).findOneBy({ id: salleId });
            if (!salle)
                return (0, response_1.generateServerErrorCode)(res, 404, null, "Salle introuvable.");
        }
        // ✅ Si association existe déjà → incrémenter la quantité
        // ✅ MODIFIÉ : vérifie duplicate seulement si salleId est fourni
        const existing = salleId ? await data_source_1.myDataSource.getRepository(equipement_1.Equipement)
            .findOne({ where: { typeEquipementId, salleId } }) : null;
        if (existing) {
            existing.quantite += quantite || 1;
            if (etat)
                existing.etat = etat;
            const updated = await data_source_1.myDataSource.getRepository(equipement_1.Equipement).save(existing);
            return (0, response_1.success)(res, 200, updated, "Quantité mise à jour.");
        }
        const eq = data_source_1.myDataSource.getRepository(equipement_1.Equipement).create({
            typeEquipementId, salleId,
            quantite: quantite || 1,
            etat: etat || "fonctionnel",
        });
        const errors = await (0, class_validator_1.validate)(eq);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const saved = await data_source_1.myDataSource.getRepository(equipement_1.Equipement).save(eq);
        return (0, response_1.success)(res, 201, saved, "Équipement créé avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "L'équipement n'a pas pu être créé.");
    }
};
exports.createEquipement = createEquipement;
const getAllEquipement = async (req, res) => {
    try {
        const { limit, startIndex } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, equipement_1.Equipement);
        const [data, totalElements] = await data_source_1.myDataSource.getRepository(equipement_1.Equipement)
            .createQueryBuilder("eq")
            .leftJoinAndSelect("eq.typeEquipement", "typeEquipement")
            .leftJoinAndSelect("eq.salle", "salle")
            .where("eq.deletedAt IS NULL")
            .skip(startIndex).take(limit)
            .getManyAndCount();
        return (0, response_1.success)(res, 200, { data, totalPages: Math.ceil(totalElements / limit), totalElements, limit }, "Liste des équipements récupérée avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer les équipements.");
    }
};
exports.getAllEquipement = getAllEquipement;
const getEquipement = async (req, res) => {
    try {
        const eq = await data_source_1.myDataSource.getRepository(equipement_1.Equipement)
            .createQueryBuilder("eq")
            .leftJoinAndSelect("eq.typeEquipement", "typeEquipement")
            .leftJoinAndSelect("eq.salle", "salle")
            .where("eq.id = :id", { id: parseInt(req.params.id) })
            .getOne();
        if (!eq)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Équipement introuvable.");
        return (0, response_1.success)(res, 200, eq, "Équipement trouvé.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de récupérer l'équipement.");
    }
};
exports.getEquipement = getEquipement;
const updateEquipement = async (req, res) => {
    try {
        const eq = await data_source_1.myDataSource.getRepository(equipement_1.Equipement).findOneBy({ id: parseInt(req.params.id) });
        if (!eq)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Équipement introuvable.");
        data_source_1.myDataSource.getRepository(equipement_1.Equipement).merge(eq, req.body);
        const errors = await (0, class_validator_1.validate)(eq);
        if (errors.length > 0)
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        const updated = await data_source_1.myDataSource.getRepository(equipement_1.Equipement).save(eq);
        return (0, response_1.success)(res, 200, updated, "Équipement modifié avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de modifier l'équipement.");
    }
};
exports.updateEquipement = updateEquipement;
const deleteEquipement = async (req, res) => {
    try {
        const eq = await data_source_1.myDataSource.getRepository(equipement_1.Equipement).findOneBy({ id: parseInt(req.params.id) });
        if (!eq)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Équipement introuvable.");
        await data_source_1.myDataSource.getRepository(equipement_1.Equipement).softRemove(eq);
        return (0, response_1.success)(res, 200, eq, "Équipement supprimé avec succès.");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Impossible de supprimer l'équipement.");
    }
};
exports.deleteEquipement = deleteEquipement;
