import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Avis } from "../entity/Avis";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createAvis = async (req: Request, res: Response) => {
    const avis = myDataSource.getRepository(Avis).create(req.body);
    const errors = await validate(avis)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Avis).save(avis)
    .then(avis => {
        const message = `L\' avis ${req.body.nom} a bien été créé.`
        return success(res,201, avis,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cet avis existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cet avis existe déjà.')
        }
        const message = `L\' avis n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const getAllAvis = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Avis);
    let reque = await myDataSource.getRepository(Avis)
    .createQueryBuilder('avis')
    .leftJoinAndSelect('avis.produit', 'produit')
    .where("avis.deletedAt IS NULL");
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
        const message = 'L\' liste des aviss a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `L\' liste des aviss n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getAllAvisByProduct = async (req: Request, res: Response) => {
    const productId = Number(req.params.productId);
    await myDataSource.getRepository(Avis).find({
        where: {
            produit: {
                id: productId,
            }
        },
        relations: ['produit']
    })
    .then((retour) => {
        const message = 'La liste des avis a bien été récupérée.';
        return success(res, 200, { data: retour }, message);
    })
    .catch((error) => {
        const message = `La liste des avis n'a pas pu être récupérée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    });
};

export const getAvis = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Avis).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            produit:true,
    },
    })
    .then(avis => {
        if(avis === null) {
          const message = `L\' avis demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `L\' avis a bien été trouvé.`
        return success(res,200, avis,message);
    })
    .catch(error => {
        const message = `L\' avis n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateAvis = async (req: Request, res: Response) => {
    const avis = await myDataSource.getRepository(Avis).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        // relations: {
        //     produits:true,
        // },
    }
    )
    if (!avis) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cet avis existe déjà')
    }
    myDataSource.getRepository(Avis).merge(avis,req.body);
    const errors = await validate(avis);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Avis).save(avis).then(Avis => {
        const message = `L\' avis ${avis.id} a bien été modifié.`
        return success(res,200, Avis,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cet avis existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cet avis existe déjà')
        }
        const message = `L\' avis n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteAvis = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Avis', parseInt(req.params.id));
    await myDataSource.getRepository(Avis)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        // relations:{
        //     produits:true,
        // }
        })
    .then(avis => {        
        if(avis === null) {
          const message = `L\' avis demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cet avis est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cet avis est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Avis).softRemove(avis)
            .then(_ => {
                const message = `L\' avis avec l'identifiant n°${avis.id} a bien été supprimé.`;
                return success(res,200, avis,message);
            })
        }
    }).catch(error => {
        const message = `L\' avis n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
