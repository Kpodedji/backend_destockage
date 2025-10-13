import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Couleur } from "../entity/Couleur";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createCouleur = async (req: Request, res: Response) => {
    const couleur = myDataSource.getRepository(Couleur).create(req.body);
    const errors = await validate(couleur)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Couleur).save(couleur)
    .then(couleur => {
        const message = `La couleur ${req.body.nom} a bien été créé.`
        return success(res,201, couleur,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette couleur existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette couleur existe déjà.')
        }
        const message = `La couleur n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllCouleur = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Couleur).find({
//         relations:{
//             produits:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des couleurs a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des couleurs n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllCouleur = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Couleur);
    let reque = await myDataSource.getRepository(Couleur)
    .createQueryBuilder('couleur')
    .leftJoinAndSelect('couleur.produits', 'produits')
    .where("couleur.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    if(limit>0){
        reque.take(limit)
    }
    
    reque.getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des couleurs a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des couleurs n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getCouleur = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Couleur).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            produits:true,
    },
    })
    .then(couleur => {
        if(couleur === null) {
          const message = `La couleur demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La couleur a bien été trouvé.`
        return success(res,200, couleur,message);
    })
    .catch(error => {
        const message = `La couleur n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateCouleur = async (req: Request, res: Response) => {
    const couleur = await myDataSource.getRepository(Couleur).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            produits:true,
        },
    }
    )
    if (!couleur) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette couleur existe déjà')
    }
    myDataSource.getRepository(Couleur).merge(couleur,req.body);
    const errors = await validate(couleur);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Couleur).save(couleur).then(Couleur => {
        const message = `La couleur ${couleur.id} a bien été modifié.`
        return success(res,200, Couleur,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette couleur existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette couleur existe déjà')
        }
        const message = `La couleur n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteCouleur = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Couleur', parseInt(req.params.id));
    await myDataSource.getRepository(Couleur)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            produits:true,
        }
        })
    .then(couleur => {        
        if(couleur === null) {
          const message = `La couleur demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette couleur est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette couleur est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Couleur).softRemove(couleur)
            .then(_ => {
                const message = `La couleur avec l'identifiant n°${couleur.id} a bien été supprimé.`;
                return success(res,200, couleur,message);
            })
        }
    }).catch(error => {
        const message = `La couleur n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
