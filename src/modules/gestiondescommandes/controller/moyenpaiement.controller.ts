import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { MoyenPaiement } from "../entity/MoyenPaiement";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";




export const createMoyenPaiement = async (req: Request, res: Response) => {
    const moyenPaiement = myDataSource.getRepository(MoyenPaiement).create(req.body);
    const errors = await validate(moyenPaiement)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(MoyenPaiement).save(moyenPaiement)
    .then((moyenPaiement : MoyenPaiement | MoyenPaiement[]) => {
        const id = !isArray(moyenPaiement) ? moyenPaiement.libelle : '';
        const message = `Le moyen de paiement  ${id} a bien été créé.`
        return success(res,201,moyenPaiement,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce moyen de paiement existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce moyen de paiement existe déjà.')
        }
        const message = `Ce moyen de paiement  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllMoyenPaiement = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(MoyenPaiement).find({
//         relations:{
//             commandes:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des coupons a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des coupons n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllMoyenPaiement = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, MoyenPaiement);
    let reque = await myDataSource.getRepository(MoyenPaiement)
    .createQueryBuilder('moyen_paiement')
    .where("moyen_paiement.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des moyens de paiements a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des moyens de paiements n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getmoyenPaiement = async (req: Request, res: Response) => {
    await myDataSource.getRepository(MoyenPaiement).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            commandes:true,
    },
    })
    .then(moyenPaiement => {
        if(moyenPaiement === null) {
          const message = `Ce moyen de paiement demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Ce moyen de paiement a bien été trouvé.`
        return success(res,200,moyenPaiement,message);
    })
    .catch(error => {
        const message = `Ce moyen de paiement  n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateMoyenPaiement = async (req: Request, res: Response) => {
    const moyenPaiement = await myDataSource.getRepository(MoyenPaiement).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            commandes:true,
            
        },
    }
    )
    if (!moyenPaiement) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce moyen de paiement existe déjà')
    }
    myDataSource.getRepository(MoyenPaiement).merge(moyenPaiement,req.body);
    const errors = await validate(moyenPaiement);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(MoyenPaiement).save(moyenPaiement).then(moyenPaiement => {
        const message = `Ce moyen de paiement  ${moyenPaiement.id} a bien été modifié.`
        return success(res,200,moyenPaiement,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce moyen de paiement existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce moyen de paiement existe déjà')
        }
        const message = `Ce moyen de paiement  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteMoyenPaiement = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('MoyenPaiement', parseInt(req.params.id));
    await myDataSource.getRepository(MoyenPaiement)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        // relations:{
        //     commandes:true,
            
        // }
        })
    .then(moyenPaiement => {        
        if(moyenPaiement === null) {
          const message = `Ce moyen de paiement  demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Ce moyen de paiement  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce moyen de paiement  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(MoyenPaiement).softRemove(moyenPaiement)
            .then(_ => {
                const message = `Ce moyen de paiement  avec l'identifiant n°${moyenPaiement.id} a bien été supprimé.`;
                return success(res,200, moyenPaiement,message);
            })
        }
    }).catch(error => {
        const message = `Ce moyen de paiement  n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
