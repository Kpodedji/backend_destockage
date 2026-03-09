import { Permission } from "../entity/permission.entity"
import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";

export const createPermission = async (req: Request, res: Response) => {
    const permission = myDataSource.getRepository(Permission).create(req.body);
    const errors = await validate(permission)
    if (errors.length > 0) {
        return generateServerErrorCode(res, 400, errors, validateMessage(errors))
    }
    await myDataSource.getRepository(Permission).save(permission)
    .then(permission => {
        return success(res, 201, permission, `La permission ${req.body.nom} a bien été créée.`);
    })
    .catch(error => {
        if (error instanceof ValidationError || error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Cette permission existe déjà')
        }
        return generateServerErrorCode(res, 500, error, "La permission n'a pas pu être ajoutée.")
    })
}

// ✅ Simple liste sans pagination (pour les selects/dropdowns)
export const getPermissions = async (req: Request, res: Response) => {
    try {
        const permissions = await myDataSource.getRepository(Permission)
            .createQueryBuilder('permission')
            .select(['permission.id', 'permission.nom', 'permission.description', 'permission.createdAt'])
            .where('permission.deletedAt IS NULL')
            .orderBy('permission.createdAt', 'DESC')
            .getMany()
        return success(res, 200, permissions, 'La liste des permissions a bien été récupérée.')
    } catch (error) {
        return generateServerErrorCode(res, 500, error, "La liste des permissions n'a pas pu être récupérée.")
    }
};

// ✅ Avec pagination + recherche + tri
export const getAllPermissions = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Permission);

    try {
        let query = myDataSource.getRepository(Permission)
            .createQueryBuilder('permission')
            .where("permission.deletedAt IS NULL");

        if (searchQueries.length > 0) {
            query.andWhere(new Brackets(qb => {
                qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
            }));
        }

        query.orderBy('permission.createdAt', 'DESC')

        const [data, totalElements] = await query
            .skip(startIndex)
            .take(limit)
            .getManyAndCount();

        const totalPages = Math.ceil(totalElements / limit);
        return success(res, 200, { data, totalPages, totalElements, limit }, 'La liste des permissions a bien été récupérée.');
    } catch (error) {
        return generateServerErrorCode(res, 500, error, "La liste des permissions n'a pas pu être récupérée.");
    }
};

export const getPermission = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Permission).findOneBy({ id: parseInt(req.params.id) })
    .then(permission => {
        if (!permission) return generateServerErrorCode(res, 400, "L'id n'existe pas", "La permission demandée n'existe pas.")
        return success(res, 200, permission, 'La permission a bien été trouvée.');
    })
    .catch(error => generateServerErrorCode(res, 500, error, "La permission n'a pas pu être récupérée."))
};

export const getPermissionNotIn = async (req: Request, res: Response) => {
    const userId = req.params.userId;
    const sesPermissions = await myDataSource.getRepository(Permission)
        .createQueryBuilder("permission")
        .select("permission.id")
        .leftJoinAndSelect("permission.rolePermissions", "rolePermission")
        .leftJoinAndSelect("rolePermission.role", "role")
        .where("role.id = :id", { id: userId })
        .getMany();

    await myDataSource.getRepository(Permission)
        .createQueryBuilder("per")
        .where(`per.id NOT IN (:...ids)`, { ids: sesPermissions.map(p => p.id) })
        .getMany()
    .then(permission => {
        if (!permission) return generateServerErrorCode(res, 400, "L'id n'existe pas", "La permission demandée n'existe pas.")
        return success(res, 200, permission, 'Les permissions ont bien été récupérées.');
    })
    .catch(error => generateServerErrorCode(res, 500, error, "La permission n'a pas pu être récupérée."))
};

export const updatePermission = async (req: Request, res: Response) => {
    const permission = await myDataSource.getRepository(Permission).findOneBy({ id: parseInt(req.params.id) })
    if (!permission) return generateServerErrorCode(res, 400, "L'id n'existe pas", "Cette permission n'existe pas.")
    myDataSource.getRepository(Permission).merge(permission, req.body);
    const errors = await validate(permission)
    if (errors.length > 0) return generateServerErrorCode(res, 400, errors, validateMessage(errors))
    await myDataSource.getRepository(Permission).save(permission)
    .then(permission => success(res, 200, permission, `La permission a bien été modifiée.`))
    .catch(error => {
        if (error instanceof ValidationError || error.code == "ER_DUP_ENTRY")
            return generateServerErrorCode(res, 400, error, 'Cette permission existe déjà')
        return generateServerErrorCode(res, 500, error, "La permission n'a pas pu être modifiée.")
    })
}

export const deletePermission = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Permission', parseInt(req.params.id));
    await myDataSource.getRepository(Permission).findOneBy({ id: parseInt(req.params.id) })
    .then(permission => {
        if (!permission) return generateServerErrorCode(res, 400, "L'id n'existe pas", "La permission demandée n'existe pas.");
        if (resultat) return generateServerErrorCode(res, 400, "Liée à d'autres enregistrements", "Cette permission est liée à d'autres enregistrements.");
        myDataSource.getRepository(Permission).softRemove(permission)
        .then(_ => success(res, 200, permission, `La permission n°${permission.id} a bien été supprimée.`))
    })
    .catch(error => generateServerErrorCode(res, 500, error, "La permission n'a pas pu être supprimée."))
}