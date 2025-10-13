import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets, IsNull, Not } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { SuiviCommande } from "../entity/SuiviCommande";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { StatutCommande } from "../entity/StatutCommande";


export const createSuiviCommande = async (req: Request, res: Response) => {
    if(req["files"]){
        for(let i in req["files"]){
            req.body[i] = req["files"][i][0].originalname;
         }  
    }
    const suiviCommande = myDataSource.getRepository(SuiviCommande).create(req.body);
    const errors = await validate(suiviCommande)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(SuiviCommande).save(suiviCommande)
    .then(suiviCommande=> {
        const message = `Le suivi a bien été créé.`
        return success(res,201, suiviCommande,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce suivi existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce suivi existe déjà');
        }
        const message = `Le suivi n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })
}

// export const getAllSuiviCommande = async (req: Request, res: Response) => {
//     const commandeId = req.headers['commandeId'];
//     await myDataSource.getRepository(SuiviCommande).find({
//         relations:{
//             commande:true,
//             statutcommande:true
//         },
//         where: { id: Number(commandeId) }
//     })
//     .then((retour) => {
//         const message = 'La liste des commandes a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des commandes n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllSuiviCommandeByCommandeRef = async (req: Request, res: Response) => {
    // await myDataSource.getRepository(StatutCommande)
    // .createQueryBuilder('statutcommande')
    // .leftJoinAndSelect('statutcommande.suivicommandes', 'suivicommande')
    // .leftJoinAndSelect('suivicommande.commande', 'commande')
    // .andWhere("commande.refCommande = :refcommande or suivicommande.id is null",{ refcommande:req.params.ref })
    // .getMany()
    // .then(data => {
    //     const message = 'La liste des suivis a bien été récupéré.';
    //     return success(res,200,data, message);
    // }).catch(error => {
    //     const message = `La liste des suivis n'a pas pu être récupéré. Réessayez dans quelques instants.`
    //     return generateServerErrorCode(res,500,error,message)
    // })

    try {
        const suivicommande = await myDataSource.getRepository(SuiviCommande)
        .createQueryBuilder('suivicommande')
        .leftJoinAndSelect('suivicommande.statutcommande', 'statutcommande')
        .leftJoinAndSelect('suivicommande.commande', 'commande')
        .andWhere("commande.refCommande = :refcommande",{ refcommande:req.params.ref })
        .getMany();
        const statutCommande = await myDataSource.getRepository(StatutCommande).find();
        statutCommande.forEach(statutCommande => {
            statutCommande["suivicommande"]=null;
            suivicommande.forEach(suivicommande => {
                if(statutCommande.id == suivicommande.statutcommande.id) {
                    statutCommande["suivicommande"]= suivicommande;
                    return;
                }
            });
       });
        
        
        const message = 'La liste des suivis a bien été récupéré.';
        return success(res,200,statutCommande, message);
        
    } catch (error) {
        const message = `La liste des suivis n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    }
};


export const getAllSuiviCommande = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, SuiviCommande);
    let reque = await myDataSource.getRepository(SuiviCommande)
    .createQueryBuilder('suivi_commande')
    .leftJoinAndSelect('suivi_commande.commande', 'commande')
    .leftJoinAndSelect('suivi_commande.statutcommande', 'statutcommande')
    .where("suivi_commande.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des suivis a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des suivis n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getSuiviCommande = async (req: Request, res: Response) => {
    await myDataSource.getRepository(SuiviCommande).findOne(
      { where: {
            id: parseInt(req.params.id)
        }
    })
    .then(suiviCommande => {
        if(suiviCommande === null) {
          const message = `Le suivi n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le suivi a bien été trouvée.`
        return success(res,200, suiviCommande,message);
    })
    .catch(error => {
        const message = `Le suivi n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const updateSuiviCommande = async (req: Request, res: Response) => {
    try {
        const suiviCommande = await myDataSource.getRepository(SuiviCommande).findOne({
            where: {
                id: parseInt(req.params.id),
            },
        });

        if(!suiviCommande) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce suivi existe déjà');
        }

        if(req["files"]){
            for(let i in req["files"]){
                console.log("IIIIIIII",req["files"][i]);
                req.body[i] = req["files"][i][0].originalname;
            }
        }
        myDataSource.getRepository(SuiviCommande).merge(suiviCommande, req.body);

        const errors = await validate(suiviCommande);
        if (errors.length > 0) {
            const message = validateMessage(errors);
            return generateServerErrorCode(res, 400, errors, message);
        }
        await myDataSource.getRepository(SuiviCommande).update(suiviCommande.id, suiviCommande);

        const successMessage = `Le suivi ${suiviCommande.id} a bien été modifié.`;
        return success(res, 200, suiviCommande, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le suivi n'a pas pu être modifié. Réessayez dans quelques instants.`);
    }   
}
  
export const deleteSuiviCommande = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('SuiviCommande', parseInt(req.params.id));
    await myDataSource.getRepository(SuiviCommande).findOneBy({id: parseInt(req.params.id)}).then(suiviCommande => {        
        if(suiviCommande === null) {
          const message = `Le suivi demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        if(resultat){
            const message = `Ce suivi est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce suivi est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(SuiviCommande).softRemove(suiviCommande)
            .then(_ => {
                const message = `Le suivi  a bien été supprimé.`;
                return success(res,200, suiviCommande,message);
            })
        }
    }).catch(error => {
        const message = `Le suivi n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
