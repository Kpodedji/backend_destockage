"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNiveau = exports.createNiveau = exports.getAllNiveaux = void 0;
const data_source_1 = require("../../../configs/data-source");
const niveau_entity_1 = require("../entity/niveau.entity");
const response_1 = require("../../../configs/response");
const getAllNiveaux = async (req, res) => {
    try {
        const niveaux = await data_source_1.myDataSource.getRepository(niveau_entity_1.Niveau)
            .createQueryBuilder('niveau')
            .orderBy('niveau.ordre', 'ASC')
            .getMany();
        return (0, response_1.success)(res, 200, niveaux, "Liste des niveaux");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur de récupération");
    }
};
exports.getAllNiveaux = getAllNiveaux;
const createNiveau = async (req, res) => {
    try {
        const { nom, ordre } = req.body;
        const repo = data_source_1.myDataSource.getRepository(niveau_entity_1.Niveau);
        const niveau = repo.create({ nom, ordre });
        const saved = await repo.save(niveau);
        return (0, response_1.success)(res, 201, saved, "Niveau créé");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la création");
    }
};
exports.createNiveau = createNiveau;
const deleteNiveau = async (req, res) => {
    try {
        const repo = data_source_1.myDataSource.getRepository(niveau_entity_1.Niveau);
        const niveau = await repo.findOneBy({ id: +req.params.id });
        if (!niveau)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Niveau non trouvé");
        await repo.softRemove(niveau);
        return (0, response_1.success)(res, 200, null, "Niveau supprimé");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la suppression");
    }
};
exports.deleteNiveau = deleteNiveau;
