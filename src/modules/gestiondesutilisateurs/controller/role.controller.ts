import { Request, Response } from "express";
import { myDataSource } from "../../../configs/data-source";
import { Role } from "../entity/role.entity";
import { Permission } from "../entity/permission.entity";
import { RolePermission } from "../entity/RolePermission.entity";
import { validate } from "class-validator";
import {
  success,
  generateServerErrorCode,
  validateMessage,
} from "../../../configs/response";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createRole = async (req: Request, res: Response) => {
  try {
    const { nom, description, isAdmin, permissions } = req.body;

    const roleRepo = myDataSource.getRepository(Role);
    const permRepo = myDataSource.getRepository(Permission);
    const rpRepo   = myDataSource.getRepository(RolePermission);

    const role = roleRepo.create({ nom, description, isAdmin: isAdmin ?? false });

    const errors = await validate(role);
    if (errors.length > 0) {
      return generateServerErrorCode(res, 400, errors, validateMessage(errors));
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

    return success(res, 201, savedRole, "Role cree avec succes");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la creation du role");
  }
};

export const getAllRoles = async (req: Request, res: Response) => {
  try {
    const { page, limit, startIndex, searchTerm, searchQueries } = paginationAndRechercheInit(req, Role);

    const qb = myDataSource.getRepository(Role)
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

    return success(res, 200, { data, total, page, limit, totalPages: Math.ceil(total / limit) }, "Liste des roles");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur de recuperation");
  }
};

export const getRole = async (req: Request, res: Response) => {
  try {
    const role = await myDataSource.getRepository(Role).findOne({
      where: { id: +req.params.id },
      relations: ["rolePermissions", "rolePermissions.permission", "users"],
    });
    if (!role) return generateServerErrorCode(res, 404, null, "Role non trouve");
    return success(res, 200, role, "Role trouve");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
  }
};

export const getSimpleRole = async (req: Request, res: Response) => {
  try {
    const role = await myDataSource.getRepository(Role).findOne({
      where: { id: +req.params.id },
      relations: ["rolePermissions", "rolePermissions.permission"],
    });
    if (!role) return generateServerErrorCode(res, 404, null, "Role non trouve");
    return success(res, 200, role, "Role trouve");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
  }
};

export const updateRole = async (req: Request, res: Response) => {
  try {
    const { nom, description, isAdmin, permissions } = req.body;

    const roleRepo = myDataSource.getRepository(Role);
    const rpRepo   = myDataSource.getRepository(RolePermission);
    const permRepo = myDataSource.getRepository(Permission);

    const role = await roleRepo.findOneBy({ id: +req.params.id });
    if (!role) return generateServerErrorCode(res, 404, null, "Role non trouve");

    role.nom         = nom         ?? role.nom;
    role.description = description ?? role.description;
    role.isAdmin     = isAdmin     ?? role.isAdmin;  // ✅ mise à jour isAdmin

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

    return success(res, 200, role, "Role mis a jour avec succes");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la modification");
  }
};

export const deleteRole = async (req: Request, res: Response) => {
  try {
    const roleRepo = myDataSource.getRepository(Role);
    const role     = await roleRepo.findOneBy({ id: +req.params.id });
    if (!role) return generateServerErrorCode(res, 404, null, "Role non trouve");
    await roleRepo.softRemove(role);
    return success(res, 200, null, "Role supprime avec succes");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la suppression");
  }
};

export const deleteRolePermission = async (req: Request, res: Response) => {
  try {
    const rpRepo = myDataSource.getRepository(RolePermission);
    const rp     = await rpRepo.findOneBy({ id: +req.params.id });
    if (!rp) return generateServerErrorCode(res, 404, null, "Association role-permission non trouvee");
    await rpRepo.softRemove(rp);
    return success(res, 200, null, "Permission retiree du role");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la suppression");
  }
};

export const createRolePermission = async (req: Request, res: Response) => {
  try {
    const { roleId, permissions } = req.body;
    if (!roleId || !Array.isArray(permissions)) {
      return generateServerErrorCode(res, 400, null, "roleId et permissions[] sont requis");
    }

    const roleRepo = myDataSource.getRepository(Role);
    const permRepo = myDataSource.getRepository(Permission);
    const rpRepo   = myDataSource.getRepository(RolePermission);

    const role = await roleRepo.findOneBy({ id: roleId });
    if (!role) return generateServerErrorCode(res, 404, null, "Role non trouve");

    const createdLinks = [];
    for (const permId of permissions) {
      const perm = await permRepo.findOneBy({ id: permId });
      if (!perm) continue;
      const exists = await rpRepo.findOne({ where: { role: { id: roleId }, permission: { id: permId } } });
      if (!exists) {
        const rp    = rpRepo.create({ role, permission: perm });
        const saved = await rpRepo.save(rp);
        createdLinks.push(saved);
      }
    }

    return success(res, 201, createdLinks, "Permissions ajoutees au role avec succes");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de l'ajout des permissions");
  }
};