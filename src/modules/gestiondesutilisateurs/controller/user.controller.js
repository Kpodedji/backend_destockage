"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getUser = exports.getAllUser = exports.createUser = void 0;
const user_entity_1 = require("../entity/user.entity");
const role_entity_1 = require("../entity/role.entity");
const data_source_1 = require("../../../configs/data-source");
const class_validator_1 = require("class-validator");
const typeorm_1 = require("typeorm");
const response_1 = require("../../../configs/response");
const paginationAndRechercheInit_1 = require("../../../configs/paginationAndRechercheInit");
const createUser = async (req, res) => {
    try {
        const userRepo = data_source_1.myDataSource.getRepository(user_entity_1.User);
        const roleRepo = data_source_1.myDataSource.getRepository(role_entity_1.Role);
        const roleIds = req.body.roleIds ?? (req.body.role?.id ? [req.body.role.id] : []);
        if (roleIds.length === 0) {
            return (0, response_1.generateServerErrorCode)(res, 400, null, "Au moins un rôle est obligatoire");
        }
        const roles = await roleRepo.findBy({ id: (0, typeorm_1.In)(roleIds) }); // ✅ In() au lieu de findByIds()
        if (roles.length === 0) {
            return (0, response_1.generateServerErrorCode)(res, 400, null, "Rôles invalides");
        }
        const { roleIds: _r, role: _ro, ...rest } = req.body;
        const user = userRepo.create({ ...rest, roles });
        const errors = await (0, class_validator_1.validate)(user);
        if (errors.length > 0) {
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        }
        const savedUser = await userRepo.save(user);
        return (0, response_1.success)(res, 201, savedUser, "Utilisateur créé avec succès");
    }
    catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Email déjà utilisé");
        }
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la création");
    }
};
exports.createUser = createUser;
const getAllUser = async (req, res) => {
    try {
        const { page, limit, startIndex, searchTerm, searchQueries } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, user_entity_1.User);
        const userRepo = data_source_1.myDataSource.getRepository(user_entity_1.User);
        const qb = userRepo
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.roles', 'role')
            .orderBy('user.createdAt', 'DESC')
            .skip(startIndex)
            .take(limit);
        if (searchTerm && searchQueries.length > 0) {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
        }
        const [users, total] = await qb.getManyAndCount();
        return (0, response_1.success)(res, 200, { data: users, total, page, limit, totalPages: Math.ceil(total / limit) }, "Liste des utilisateurs");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur de récupération");
    }
};
exports.getAllUser = getAllUser;
const getUser = async (req, res) => {
    try {
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({
            where: { id: +req.params.id },
            relations: ['roles', 'roles.rolePermissions', 'roles.rolePermissions.permission'],
        });
        if (!user)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Utilisateur non trouvé");
        return (0, response_1.success)(res, 200, user, "Utilisateur trouvé");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur serveur");
    }
};
exports.getUser = getUser;
const updateUser = async (req, res) => {
    try {
        const userRepo = data_source_1.myDataSource.getRepository(user_entity_1.User);
        const roleRepo = data_source_1.myDataSource.getRepository(role_entity_1.Role);
        const user = await userRepo.findOne({
            where: { id: +req.params.id },
            relations: ['roles'],
        });
        if (!user)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Utilisateur non trouvé");
        const roleIds = req.body.roleIds ?? (req.body.role?.id ? [req.body.role.id] : []);
        if (roleIds.length > 0) {
            const roles = await roleRepo.findBy({ id: (0, typeorm_1.In)(roleIds) }); // ✅ In()
            user.roles = roles;
        }
        const { roleIds: _r, role: _ro, ...rest } = req.body;
        userRepo.merge(user, rest);
        await userRepo.save(user);
        return (0, response_1.success)(res, 200, user, "Utilisateur modifié avec succès");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur de modification");
    }
};
exports.updateUser = updateUser;
const deleteUser = async (req, res) => {
    try {
        const repo = data_source_1.myDataSource.getRepository(user_entity_1.User);
        const user = await repo.findOne({ where: { id: +req.params.id } });
        if (!user)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Utilisateur non trouvé");
        await repo.remove(user);
        return (0, response_1.success)(res, 200, null, "Utilisateur supprimé avec succès");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur de suppression");
    }
};
exports.deleteUser = deleteUser;
