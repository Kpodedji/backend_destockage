import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets, IsNull, Not } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { StatutCommande } from "../entity/StatutCommande";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";


export const createStatutCommande = async (req: Request, res: Response) => {
    if(req["files"]){
        for(let i in req["files"]){
            req.body[i] = req["files"][i][0].originalname;
         }  
    }
        const dernierStatut = await myDataSource.getRepository(StatutCommande).find({
            order: {
                ordre: "DESC"
            },
            take: 1
        });

        let i = 1; 
        if (dernierStatut.length > 0) {
            i = dernierStatut[0].ordre + 1;
        }

        if (req.body.ordre == null) {
            req.body.ordre = i;
        } else if (req.body.ordre != i) {
            return generateServerErrorCode(res, 400, null, `L'ordre du statut doit être égal à ${i}.`);
        }
    const statutCommande = myDataSource.getRepository(StatutCommande).create(req.body);
    const errors = await validate(statutCommande)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    if(req.body.ordre == null){
        req.body.ordre = 0;
    }
    await myDataSource.getRepository(StatutCommande).save(statutCommande)
    .then(statutCommande=> {
        const message = `Le statut ${req.body.libelle} a bien été créée.`
        return success(res,201, statutCommande,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce statut existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce statut existe déjà');
        }
        const message = `Le statut n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })
}

export const getAllStatutCommande = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, StatutCommande);
    let reque = await myDataSource.getRepository(StatutCommande)
    .createQueryBuilder('statut_commande')
    .leftJoinAndSelect('statut_commande.suivicommandes', 'suivicommandes')
    .where("statut_commande.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des statuts a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des statuts n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getStatutCommande = async (req: Request, res: Response) => {
    await myDataSource.getRepository(StatutCommande).findOne(
      { where: {
            id: parseInt(req.params.id)
        }
    })
    .then(statutCommande => {
        if(statutCommande === null) {
          const message = `Le statut n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le statut a bien été trouvée.`
        return success(res,200, statutCommande,message);
    })
    .catch(error => {
        const message = `Le statut n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const updateStatutCommande = async (req: Request, res: Response) => {
    try {
        const statutCommande = await myDataSource.getRepository(StatutCommande).findOne({
            where: {
                id: parseInt(req.params.id),
            },
        });

        if(!statutCommande) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce statut existe déjà');
        }

        if(req["files"]){
            for(let i in req["files"]){
                console.log("IIIIIIII",req["files"][i]);
                req.body[i] = req["files"][i][0].originalname;
            }
        }
        myDataSource.getRepository(StatutCommande).merge(statutCommande, req.body);

        const errors = await validate(statutCommande);
        if (errors.length > 0) {
            const message = validateMessage(errors);
            return generateServerErrorCode(res, 400, errors, message);
        }
        await myDataSource.getRepository(StatutCommande).update(statutCommande.id, statutCommande);

        const successMessage = `Le statut ${statutCommande.id} a bien été modifié.`;
        return success(res, 200, statutCommande, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le statut n'a pas pu être modifié. Réessayez dans quelques instants.`);
    }   
}
  
export const deleteStatutCommande = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('StatutCommande', parseInt(req.params.id));
    await myDataSource.getRepository(StatutCommande).findOneBy({id: parseInt(req.params.id)}).then(statutCommande => {        
        if(statutCommande === null) {
          const message = `Le statut demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        if(resultat){
            const message = `Ce statut est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce statut est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(StatutCommande).softRemove(statutCommande)
            .then(_ => {
                const message = `Le statut ${statutCommande.libelle}  a bien été supprimé.`;
                return success(res,200, statutCommande,message);
            })
        }
    }).catch(error => {
        const message = `Le statut n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
