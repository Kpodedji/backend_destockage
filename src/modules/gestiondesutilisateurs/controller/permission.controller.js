"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePermission = exports.updatePermission = exports.getPermissionNotIn = exports.getPermission = exports.getAllPermissions = exports.getPermissions = exports.createPermission = void 0;
const permission_entity_1 = require("../entity/permission.entity");
const data_source_1 = require("../../../configs/data-source");
const response_1 = require("../../../configs/response");
const class_validator_1 = require("class-validator");
const paginationAndRechercheInit_1 = require("../../../configs/paginationAndRechercheInit");
const typeorm_1 = require("typeorm");
const checkRelationsOneToManyBeforDelete_1 = require("../../../configs/checkRelationsOneToManyBeforDelete");
const createPermission = async (req, res) => {
    const permission = data_source_1.myDataSource.getRepository(permission_entity_1.Permission).create(req.body);
    const errors = await (0, class_validator_1.validate)(permission);
    if (errors.length > 0) {
        return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
    }
    await data_source_1.myDataSource.getRepository(permission_entity_1.Permission).save(permission)
        .then(permission => {
        return (0, response_1.success)(res, 201, permission, `La permission ${req.body.nom} a bien été créée.`);
    })
        .catch(error => {
        if (error instanceof class_validator_1.ValidationError || error.code == "ER_DUP_ENTRY") {
            return (0, response_1.generateServerErrorCode)(res, 400, error, 'Cette permission existe déjà');
        }
        return (0, response_1.generateServerErrorCode)(res, 500, error, "La permission n'a pas pu être ajoutée.");
    });
};
exports.createPermission = createPermission;
// ✅ Simple liste sans pagination (pour les selects/dropdowns)
const getPermissions = async (req, res) => {
    try {
        const permissions = await data_source_1.myDataSource.getRepository(permission_entity_1.Permission)
            .createQueryBuilder('permission')
            .select(['permission.id', 'permission.nom', 'permission.description', 'permission.createdAt'])
            .where('permission.deletedAt IS NULL')
            .orderBy('permission.createdAt', 'DESC')
            .getMany();
        return (0, response_1.success)(res, 200, permissions, 'La liste des permissions a bien été récupérée.');
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "La liste des permissions n'a pas pu être récupérée.");
    }
};
exports.getPermissions = getPermissions;
// ✅ Avec pagination + recherche + tri
const getAllPermissions = async (req, res) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, permission_entity_1.Permission);
    try {
        let query = data_source_1.myDataSource.getRepository(permission_entity_1.Permission)
            .createQueryBuilder('permission')
            .where("permission.deletedAt IS NULL");
        if (searchQueries.length > 0) {
            query.andWhere(new typeorm_1.Brackets(qb => {
                qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
            }));
        }
        query.orderBy('permission.createdAt', 'DESC');
        const [data, totalElements] = await query
            .skip(startIndex)
            .take(limit)
            .getManyAndCount();
        const totalPages = Math.ceil(totalElements / limit);
        return (0, response_1.success)(res, 200, { data, totalPages, totalElements, limit }, 'La liste des permissions a bien été récupérée.');
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "La liste des permissions n'a pas pu être récupérée.");
    }
};
exports.getAllPermissions = getAllPermissions;
const getPermission = async (req, res) => {
    await data_source_1.myDataSource.getRepository(permission_entity_1.Permission).findOneBy({ id: parseInt(req.params.id) })
        .then(permission => {
        if (!permission)
            return (0, response_1.generateServerErrorCode)(res, 400, "L'id n'existe pas", "La permission demandée n'existe pas.");
        return (0, response_1.success)(res, 200, permission, 'La permission a bien été trouvée.');
    })
        .catch(error => (0, response_1.generateServerErrorCode)(res, 500, error, "La permission n'a pas pu être récupérée."));
};
exports.getPermission = getPermission;
const getPermissionNotIn = async (req, res) => {
    const userId = req.params.userId;
    const sesPermissions = await data_source_1.myDataSource.getRepository(permission_entity_1.Permission)
        .createQueryBuilder("permission")
        .select("permission.id")
        .leftJoinAndSelect("permission.rolePermissions", "rolePermission")
        .leftJoinAndSelect("rolePermission.role", "role")
        .where("role.id = :id", { id: userId })
        .getMany();
    await data_source_1.myDataSource.getRepository(permission_entity_1.Permission)
        .createQueryBuilder("per")
        .where(`per.id NOT IN (:...ids)`, { ids: sesPermissions.map(p => p.id) })
        .getMany()
        .then(permission => {
        if (!permission)
            return (0, response_1.generateServerErrorCode)(res, 400, "L'id n'existe pas", "La permission demandée n'existe pas.");
        return (0, response_1.success)(res, 200, permission, 'Les permissions ont bien été récupérées.');
    })
        .catch(error => (0, response_1.generateServerErrorCode)(res, 500, error, "La permission n'a pas pu être récupérée."));
};
exports.getPermissionNotIn = getPermissionNotIn;
const updatePermission = async (req, res) => {
    const permission = await data_source_1.myDataSource.getRepository(permission_entity_1.Permission).findOneBy({ id: parseInt(req.params.id) });
    if (!permission)
        return (0, response_1.generateServerErrorCode)(res, 400, "L'id n'existe pas", "Cette permission n'existe pas.");
    data_source_1.myDataSource.getRepository(permission_entity_1.Permission).merge(permission, req.body);
    const errors = await (0, class_validator_1.validate)(permission);
    if (errors.length > 0)
        return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
    await data_source_1.myDataSource.getRepository(permission_entity_1.Permission).save(permission)
        .then(permission => (0, response_1.success)(res, 200, permission, `La permission a bien été modifiée.`))
        .catch(error => {
        if (error instanceof class_validator_1.ValidationError || error.code == "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, 'Cette permission existe déjà');
        return (0, response_1.generateServerErrorCode)(res, 500, error, "La permission n'a pas pu être modifiée.");
    });
};
exports.updatePermission = updatePermission;
const deletePermission = async (req, res) => {
    const resultat = await (0, checkRelationsOneToManyBeforDelete_1.checkRelationsOneToMany)('Permission', parseInt(req.params.id));
    await data_source_1.myDataSource.getRepository(permission_entity_1.Permission).findOneBy({ id: parseInt(req.params.id) })
        .then(permission => {
        if (!permission)
            return (0, response_1.generateServerErrorCode)(res, 400, "L'id n'existe pas", "La permission demandée n'existe pas.");
        if (resultat)
            return (0, response_1.generateServerErrorCode)(res, 400, "Liée à d'autres enregistrements", "Cette permission est liée à d'autres enregistrements.");
        data_source_1.myDataSource.getRepository(permission_entity_1.Permission).softRemove(permission)
            .then(_ => (0, response_1.success)(res, 200, permission, `La permission n°${permission.id} a bien été supprimée.`));
    })
        .catch(error => (0, response_1.generateServerErrorCode)(res, 500, error, "La permission n'a pas pu être supprimée."));
};
exports.deletePermission = deletePermission;
