import { Request, Response } from "express";
import { User } from "../entity/user.entity";
import { Role } from "../entity/role.entity";
import { myDataSource } from "../../../configs/data-source";
import { validate } from "class-validator";
import { In } from "typeorm";
import {
  success,
  generateServerErrorCode,
  validateMessage
} from "../../../configs/response";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createUser = async (req: Request, res: Response) => {
  try {
    const userRepo = myDataSource.getRepository(User);
    const roleRepo = myDataSource.getRepository(Role);

    const roleIds: number[] = req.body.roleIds ?? (req.body.role?.id ? [req.body.role.id] : []);
    if (roleIds.length === 0) {
      return generateServerErrorCode(res, 400, null, "Au moins un rôle est obligatoire");
    }

    const roles = await roleRepo.findBy({ id: In(roleIds) }); // ✅ In() au lieu de findByIds()
    if (roles.length === 0) {
      return generateServerErrorCode(res, 400, null, "Rôles invalides");
    }

    const { roleIds: _r, role: _ro, ...rest } = req.body;
    const user = userRepo.create({ ...rest, roles });

    const errors = await validate(user);
    if (errors.length > 0) {
      return generateServerErrorCode(res, 400, errors, validateMessage(errors));
    }

    const savedUser = await userRepo.save(user);
    return success(res, 201, savedUser, "Utilisateur créé avec succès");
  } catch (error: any) {
    if (error.code === "ER_DUP_ENTRY") {
      return generateServerErrorCode(res, 400, error, "Email déjà utilisé");
    }
    return generateServerErrorCode(res, 500, error, "Erreur lors de la création");
  }
};

export const getAllUser = async (req: Request, res: Response) => {
  try {
    const { page, limit, startIndex, searchTerm, searchQueries } = paginationAndRechercheInit(req, User);
    const userRepo = myDataSource.getRepository(User);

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
    return success(res, 200, { data: users, total, page, limit, totalPages: Math.ceil(total / limit) }, "Liste des utilisateurs");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur de récupération");
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await myDataSource.getRepository(User).findOne({
      where: { id: +req.params.id },
      relations: ['roles', 'roles.rolePermissions', 'roles.rolePermissions.permission'],
    });
    if (!user) return generateServerErrorCode(res, 404, null, "Utilisateur non trouvé");
    return success(res, 200, user, "Utilisateur trouvé");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const userRepo = myDataSource.getRepository(User);
    const roleRepo = myDataSource.getRepository(Role);

    const user = await userRepo.findOne({
      where: { id: +req.params.id },
      relations: ['roles'],
    });
    if (!user) return generateServerErrorCode(res, 404, null, "Utilisateur non trouvé");

    const roleIds: number[] = req.body.roleIds ?? (req.body.role?.id ? [req.body.role.id] : []);
    if (roleIds.length > 0) {
      const roles = await roleRepo.findBy({ id: In(roleIds) }); // ✅ In()
      user.roles = roles;
    }

    const { roleIds: _r, role: _ro, ...rest } = req.body;
    userRepo.merge(user, rest);
    await userRepo.save(user);
    return success(res, 200, user, "Utilisateur modifié avec succès");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur de modification");
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const repo = myDataSource.getRepository(User);
    const user = await repo.findOne({ where: { id: +req.params.id } });
    if (!user) return generateServerErrorCode(res, 404, null, "Utilisateur non trouvé");
    await repo.remove(user);
    return success(res, 200, null, "Utilisateur supprimé avec succès");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur de suppression");
  }
};