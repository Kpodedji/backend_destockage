import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { ModeLivraison } from "../entity/ModeLivraison";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";



export const createModeLivraison = async (req: Request, res: Response) => {
    const modeLivraison = myDataSource.getRepository(ModeLivraison).create(req.body);
    const errors = await validate(modeLivraison)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(ModeLivraison).save(modeLivraison)
    .then((modeLivraison : ModeLivraison | ModeLivraison[]) => {
        const id = !isArray(modeLivraison) ? modeLivraison.libelle : '';
        const message = `Le mode de livraison  ${id} a bien été créé.`
        return success(res,201,modeLivraison,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce mode de livraison existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce mode de livraison existe déjà.')
        }
        const message = `Ce mode de livraison  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllModeLivraison = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(ModeLivraison).find({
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

export const getAllModeLivraison = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, ModeLivraison);
    let reque = await myDataSource.getRepository(ModeLivraison)
    .createQueryBuilder('mode_livraison')
    .where("mode_livraison.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des modes de livraisons a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des modes de livraisons n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getModeLivraison = async (req: Request, res: Response) => {
    await myDataSource.getRepository(ModeLivraison).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            commandes:true,
    },
    })
    .then(modeLivraison => {
        if(modeLivraison === null) {
          const message = `Ce mode de livraison demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Ce mode de livraison a bien été trouvé.`
        return success(res,200,modeLivraison,message);
    })
    .catch(error => {
        const message = `Ce mode de livraison  n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateModeLivraion = async (req: Request, res: Response) => {
    const modeLivraison = await myDataSource.getRepository(ModeLivraison).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            commandes:true,
            
        },
    }
    )
    if (!modeLivraison) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce mode de livraison existe déjà')
    }
    myDataSource.getRepository(ModeLivraison).merge(modeLivraison,req.body);
    const errors = await validate(modeLivraison);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(ModeLivraison).save(modeLivraison).then(modeLivraison => {
        const message = `Ce mode de livraison  ${modeLivraison.id} a bien été modifié.`
        return success(res,200,modeLivraison,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce mode de livraison existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce mode de livraison existe déjà')
        }
        const message = `Ce mode de livraison  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteModeLivraison = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('ModeLivraison', parseInt(req.params.id));
    await myDataSource.getRepository(ModeLivraison)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        // relations:{
        //     commandes:true,
            
        // }
        })
    .then(modeLivraison => {        
        if(modeLivraison === null) {
          const message = `Ce mode de livraison  demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Ce mode de livraison  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce mode de livraison  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(ModeLivraison).softRemove(modeLivraison)
            .then(_ => {
                const message = `Ce mode de livraison  avec l'identifiant n°${modeLivraison.id} a bien été supprimé.`;
                return success(res,200, modeLivraison,message);
            })
        }
    }).catch(error => {
        const message = `Ce mode de livraison  n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
