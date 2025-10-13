import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { SecteurActivite } from "../entity/SecteurActivite";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createSecteurActivite = async (req: Request, res: Response) => {
    const secteurActivite = myDataSource.getRepository(SecteurActivite).create(req.body);
    const errors = await validate(secteurActivite)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(SecteurActivite).save(secteurActivite)
    .then((secteurActivite : SecteurActivite | SecteurActivite[]) => {
        const id = !isArray(secteurActivite) ? secteurActivite.id : '';
        const message = `Le secteur d'activité ${id} a bien été créé.`
        return success(res,201,secteurActivite,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce secteur d\'activité  existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce secteur d\'activité  existe déjà.')
        }
        const message = `Le secteur d\'activité n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllSecteurActivite = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(SecteurActivite).find({
//         relations:{
//             marchands:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des secteurs d\'activité a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des secteurs d\'activité n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllSecteurActivite = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, SecteurActivite);
    let reque = await myDataSource.getRepository(SecteurActivite)
    .createQueryBuilder('secteur_activite')
    .leftJoinAndSelect('secteur_activite.marchands', 'marchands')
    .where("secteur_activite.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des secteurs d\'activités a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des secteurs d\'activités n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getSecteurActivite = async (req: Request, res: Response) => {
    await myDataSource.getRepository(SecteurActivite).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            marchands:true,
    },
    })
    .then(secteurActivite => {
        if(secteurActivite === null) {
          const message = `Le secteur d\'activité demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le secteur d\'activité a bien été trouvé.`
        return success(res,200, secteurActivite,message);
    })
    .catch(error => {
        const message = `Le secteur d\'activité n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateSecteurActivite = async (req: Request, res: Response) => {
    const secteurActivite = await myDataSource.getRepository(SecteurActivite).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            marchands:true,
        },
    }
    )
    if (!secteurActivite) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce secteur d\'activité  existe déjà')
    }
    myDataSource.getRepository(SecteurActivite).merge(secteurActivite,req.body);
    const errors = await validate(secteurActivite);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(SecteurActivite).save(secteurActivite).then(secteurActivite => {
        const message = `Le secteur d\'activité ${secteurActivite.id} a bien été modifié.`
        return success(res,200, secteurActivite,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce secteur d\'activité  existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce secteur d\'activité  existe déjà')
        }
        const message = `Le secteur d\'activité n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteSecteurActivite = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('SecteurActivite', parseInt(req.params.id));
    await myDataSource.getRepository(SecteurActivite)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            marchands:true,
        }
        })
    .then(secteurActivite => {        
        if(secteurActivite === null) {
          const message = `Le secteur d\'activité demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Ce secteur d\'activité  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce secteur d\'activité  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(SecteurActivite).softRemove(secteurActivite)
            .then(_ => {
                const message = `Le secteur d\'activité avec l'identifiant n° ${req.params.id} a bien été supprimé.`;
                return success(res,200, secteurActivite,message);
            })
        }
    }).catch(error => {
        const message = `Le secteur d\'activité n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
