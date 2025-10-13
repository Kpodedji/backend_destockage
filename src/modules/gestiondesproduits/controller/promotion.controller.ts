import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Promotion } from "../entity/Promotion";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createPromotion = async (req: Request, res: Response) => {
    const promotion = myDataSource.getRepository(Promotion).create(req.body);
    const errors = await validate(promotion)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Promotion).save(promotion)
    .then(promotion => {
        const message = `La promotion ${req.body.id} a bien été créé.`
        return success(res,201, promotion,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette promotion existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette promotion existe déjà.')
        }
        const message = `La promotion n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllPromotion = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Promotion).find({
//         relations:{
//             produits:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des promotions a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des promotions n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllPromotion = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Promotion);
    let reque = await myDataSource.getRepository(Promotion)
    .createQueryBuilder('promotion')
    .leftJoinAndSelect('promotion.products', 'products')
    .leftJoinAndSelect('promotion.produit', 'produit')
    .where("promotion.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des promotions a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des promotions n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getPromotion = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Promotion).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            products:true,
    },
    })
    .then(promotion => {
        if(promotion === null) {
          const message = `La promotion demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La promotion a bien été trouvé.`
        return success(res,200, promotion,message);
    })
    .catch(error => {
        const message = `La promotion n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updatePromotion = async (req: Request, res: Response) => {
    const promotion = await myDataSource.getRepository(Promotion).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            products:true,
        },
    }
    )
    if (!promotion) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette promotion existe déjà')
    }
    myDataSource.getRepository(Promotion).merge(promotion,req.body);
    const errors = await validate(promotion);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Promotion).save(promotion).then(Promotion => {
        const message = `La promotion ${promotion.id} a bien été modifié.`
        return success(res,200, Promotion,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette promotion existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette promotion existe déjà')
        }
        const message = `La promotion n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deletePromotion = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Promotion', parseInt(req.params.id));
    await myDataSource.getRepository(Promotion)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            products:true,
        }
        })
    .then(promotion => {        
        if(promotion === null) {
          const message = `La promotion demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette promotion est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette promotion est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Promotion).softRemove(promotion)
            .then(_ => {
                const message = `La promotion avec l'identifiant n°${promotion.id} a bien été supprimé.`;
                return success(res,200, promotion,message);
            })
        }
    }).catch(error => {
        const message = `La promotion n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
