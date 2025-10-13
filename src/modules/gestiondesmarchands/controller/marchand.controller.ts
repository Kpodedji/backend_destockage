import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Marchand } from "../entity/Marchand";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";


export const createMarchand = async (req: Request, res: Response) => {
    const marchand = myDataSource.getRepository(Marchand).create(req.body);
    const errors = await validate(marchand)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res, 400, errors, message)
    }
    await myDataSource.getRepository(Marchand).save(marchand)
        .then(marchand => {
            const message = `Le marchand ${req.body.id} a bien été créé.`
            return success(res, 201, marchand, message);
        })
        .catch(error => {
            if (error instanceof ValidationError) {
                return generateServerErrorCode(res, 400, error, 'Ce marchand  existe déjà.')
            }
            if (error.code == "ER_DUP_ENTRY") {
                return generateServerErrorCode(res, 400, error, 'Ce marchand  existe déjà.')
            }
            const message = `Le marchand n'a pas pu être ajouté. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}

// export const getAllMarchand = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Marchand).find({
//         relations:{
//             produits:true,
//             secteurActivite:true
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des marchands a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des marchands n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllMarchand = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Marchand);
    let reque = await myDataSource.getRepository(Marchand)
    .createQueryBuilder('marchand')
    .leftJoinAndSelect('marchand.produits', 'produits')
    .leftJoinAndSelect('marchand.secteurActivite', 'secteurActivite')
    .where("marchand.deletedAt IS NULL");

    if(searchTerm && searchTerm != ""){
        reque = reque.andWhere("(marchand.nom LIKE :keyword OR marchand.typeMarchand LIKE :keyword OR marchand.secteurActivite LIKE :keyword)", { keyword: `%${searchTerm}%` })
    }
    await reque
    .skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des marchands a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des marchands n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getMarchand = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Marchand).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            produits: true,
            secteurActivite: true
        },
    })
        .then(marchand => {
            if (marchand === null) {
                const message = `Le marchand demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
            }
            const message = `Le marchand a bien été trouvé.`
            return success(res, 200, marchand, message);
        })
        .catch(error => {
            const message = `Le marchand n'a pas pu être récupéré. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};


export const updateMarchand = async (req: Request, res: Response) => {
    const marchand = await myDataSource.getRepository(Marchand).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            },
            // relations: {
            //     produits:true,
            //     secteurActivite:true
            // },
        }
    )
    if (!marchand) {
        return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce marchand  existe déjà')
    }
    myDataSource.getRepository(Marchand).merge(marchand, req.body);
    const errors = await validate(marchand);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res, 400, errors, message)
    }
    await myDataSource.getRepository(Marchand).save(marchand).then(marchand => {
        const message = `Le marchand ${marchand.id} a bien été modifié.`
        return success(res, 200, marchand, message);
    }).catch(error => {
        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Ce marchand  existe déjà')
        }
        if (error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Ce marchand  existe déjà')
        }
        const message = `Le marchand n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res, 500, error, message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteMarchand = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Marchand', parseInt(req.params.id));
    await myDataSource.getRepository(Marchand)
        .findOne({
            where: {
                id: parseInt(req.params.id)
            },
            relations: {
                produits: true,
                secteurActivite: true
            }
        })
        .then(marchand => {
            if (marchand === null) {
                const message = `Le marchand demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
            }

            if (resultat) {
                const message = `Ce marchand est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
                return generateServerErrorCode(res, 400, "Ce marchand est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.", message);
            } else {
                myDataSource.getRepository(Marchand).softRemove(marchand)
                    .then(_ => {
                        const message = `Le marchand avec l'identifiant n°${marchand.id} a bien été supprimé.`;
                        return success(res, 200, marchand, message);
                    })
            }
        }).catch(error => {
            const message = `Le marchand n'a pas pu être supprimé. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}
