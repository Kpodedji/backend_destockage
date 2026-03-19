"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRolePermission = exports.deleteRolePermission = exports.deleteRole = exports.updateRole = exports.getSimpleRole = exports.getRole = exports.getAllRoles = exports.createRole = void 0;
const data_source_1 = require("../../../configs/data-source");
const role_entity_1 = require("../entity/role.entity");
const permission_entity_1 = require("../entity/permission.entity");
const RolePermission_entity_1 = require("../entity/RolePermission.entity");
const class_validator_1 = require("class-validator");
const response_1 = require("../../../configs/response");
const paginationAndRechercheInit_1 = require("../../../configs/paginationAndRechercheInit");
const createRole = async (req, res) => {
    try {
        const { nom, description, isAdmin, permissions } = req.body;
        const roleRepo = data_source_1.myDataSource.getRepository(role_entity_1.Role);
        const permRepo = data_source_1.myDataSource.getRepository(permission_entity_1.Permission);
        const rpRepo = data_source_1.myDataSource.getRepository(RolePermission_entity_1.RolePermission);
        const role = roleRepo.create({ nom, description, isAdmin: isAdmin ?? false });
        const errors = await (0, class_validator_1.validate)(role);
        if (errors.length > 0) {
            return (0, response_1.generateServerErrorCode)(res, 400, errors, (0, response_1.validateMessage)(errors));
        }
        const savedRole = await roleRepo.save(role);
        if (Array.isArray(permissions)) {
            for (const permId of permissions) {
                const perm = await permRepo.findOneBy({ id: permId });
                if (perm) {
                    const rp = rpRepo.create({ role: savedRole, permission: perm });
                    await rpRepo.save(rp);
                }
            }
        }
        return (0, response_1.success)(res, 201, savedRole, "Role cree avec succes");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la creation du role");
    }
};
exports.createRole = createRole;
const getAllRoles = async (req, res) => {
    try {
        const { page, limit, startIndex, searchTerm, searchQueries } = (0, paginationAndRechercheInit_1.paginationAndRechercheInit)(req, role_entity_1.Role);
        const qb = data_source_1.myDataSource.getRepository(role_entity_1.Role)
            .createQueryBuilder('role')
            .leftJoinAndSelect('role.rolePermissions', 'rolePermission')
            .leftJoinAndSelect('rolePermission.permission', 'permission')
            .leftJoinAndSelect('role.users', 'users')
            .orderBy('role.createdAt', 'DESC')
            .skip(startIndex)
            .take(limit);
        if (searchTerm && searchQueries.length > 0) {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
        }
        const [data, total] = await qb.getManyAndCount();
        return (0, response_1.success)(res, 200, { data, total, page, limit, totalPages: Math.ceil(total / limit) }, "Liste des roles");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur de recuperation");
    }
};
exports.getAllRoles = getAllRoles;
const getRole = async (req, res) => {
    try {
        const role = await data_source_1.myDataSource.getRepository(role_entity_1.Role).findOne({
            where: { id: +req.params.id },
            relations: ["rolePermissions", "rolePermissions.permission", "users"],
        });
        if (!role)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Role non trouve");
        return (0, response_1.success)(res, 200, role, "Role trouve");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur serveur");
    }
};
exports.getRole = getRole;
const getSimpleRole = async (req, res) => {
    try {
        const role = await data_source_1.myDataSource.getRepository(role_entity_1.Role).findOne({
            where: { id: +req.params.id },
            relations: ["rolePermissions", "rolePermissions.permission"],
        });
        if (!role)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Role non trouve");
        return (0, response_1.success)(res, 200, role, "Role trouve");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur serveur");
    }
};
exports.getSimpleRole = getSimpleRole;
const updateRole = async (req, res) => {
    try {
        const { nom, description, isAdmin, permissions } = req.body;
        const roleRepo = data_source_1.myDataSource.getRepository(role_entity_1.Role);
        const rpRepo = data_source_1.myDataSource.getRepository(RolePermission_entity_1.RolePermission);
        const permRepo = data_source_1.myDataSource.getRepository(permission_entity_1.Permission);
        const role = await roleRepo.findOneBy({ id: +req.params.id });
        if (!role)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Role non trouve");
        role.nom = nom ?? role.nom;
        role.description = description ?? role.description;
        role.isAdmin = isAdmin ?? role.isAdmin; // ✅ mise à jour isAdmin
        await roleRepo.save(role);
        await rpRepo.delete({ role: { id: role.id } });
        if (Array.isArray(permissions)) {
            for (const permId of permissions) {
                const perm = await permRepo.findOneBy({ id: permId });
                if (perm) {
                    const rp = rpRepo.create({ role, permission: perm });
                    await rpRepo.save(rp);
                }
            }
        }
        return (0, response_1.success)(res, 200, role, "Role mis a jour avec succes");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la modification");
    }
};
exports.updateRole = updateRole;
const deleteRole = async (req, res) => {
    try {
        const roleRepo = data_source_1.myDataSource.getRepository(role_entity_1.Role);
        const role = await roleRepo.findOneBy({ id: +req.params.id });
        if (!role)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Role non trouve");
        await roleRepo.softRemove(role);
        return (0, response_1.success)(res, 200, null, "Role supprime avec succes");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la suppression");
    }
};
exports.deleteRole = deleteRole;
const deleteRolePermission = async (req, res) => {
    try {
        const rpRepo = data_source_1.myDataSource.getRepository(RolePermission_entity_1.RolePermission);
        const rp = await rpRepo.findOneBy({ id: +req.params.id });
        if (!rp)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Association role-permission non trouvee");
        await rpRepo.softRemove(rp);
        return (0, response_1.success)(res, 200, null, "Permission retiree du role");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de la suppression");
    }
};
exports.deleteRolePermission = deleteRolePermission;
const createRolePermission = async (req, res) => {
    try {
        const { roleId, permissions } = req.body;
        if (!roleId || !Array.isArray(permissions)) {
            return (0, response_1.generateServerErrorCode)(res, 400, null, "roleId et permissions[] sont requis");
        }
        const roleRepo = data_source_1.myDataSource.getRepository(role_entity_1.Role);
        const permRepo = data_source_1.myDataSource.getRepository(permission_entity_1.Permission);
        const rpRepo = data_source_1.myDataSource.getRepository(RolePermission_entity_1.RolePermission);
        const role = await roleRepo.findOneBy({ id: roleId });
        if (!role)
            return (0, response_1.generateServerErrorCode)(res, 404, null, "Role non trouve");
        const createdLinks = [];
        for (const permId of permissions) {
            const perm = await permRepo.findOneBy({ id: permId });
            if (!perm)
                continue;
            const exists = await rpRepo.findOne({ where: { role: { id: roleId }, permission: { id: permId } } });
            if (!exists) {
                const rp = rpRepo.create({ role, permission: perm });
                const saved = await rpRepo.save(rp);
                createdLinks.push(saved);
            }
        }
        return (0, response_1.success)(res, 201, createdLinks, "Permissions ajoutees au role avec succes");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Erreur lors de l'ajout des permissions");
    }
};
exports.createRolePermission = createRolePermission;
