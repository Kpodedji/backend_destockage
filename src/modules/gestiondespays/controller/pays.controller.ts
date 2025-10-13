import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Pays } from "../entity/Pays";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";


/*export const createPays = async (req: Request, res: Response) => {
    const media = myDataSource.getRepository(Pays).create(req.body);
    const errors = await validate(media)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Pays).save(media)
    .then(media => {
        const message = `Le pays ${req.body.id} a bien été créé.`
        return success(res,201, media,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce pays existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce pays existe déjà.')
        }
        const message = `Le pays n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}*/

export const getAllPays = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Pays);
    var requu =  myDataSource.getRepository(Pays)
    .createQueryBuilder("p")
    .orderBy('p.nom_fr_fr', "ASC")
    if(searchTerm && searchTerm != ""){
        requu = requu.andWhere("(p.code LIKE :keyword OR p.nom_fr_fr LIKE :keyword OR p.alpha2 LIKE :keyword OR p.alpha3 LIKE :keyword OR p.nom_en_gb LIKE :keyword OR p.tarifs LIKE :keyword)", { keyword: `%${searchTerm}%` })
    }
    await requu
    .skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des pays a bien été récupérée.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des pays n'a pas pu être récupérée. Réessayez dans quelques instants.`
        //res.status(500).json({ message, data: error })
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getAllPaysTarif = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Pays);
    var requu =  myDataSource.getRepository(Pays)
    .createQueryBuilder("p")
    .orderBy('p.nom_fr_fr', "ASC")
    if(searchTerm && searchTerm != ""){
        requu = requu.andWhere("(p.code LIKE :keyword OR p.nom_fr_fr LIKE :keyword OR p.alpha2 LIKE :keyword OR p.alpha3 LIKE :keyword OR p.nom_en_gb LIKE :keyword OR p.tarifs LIKE :keyword)", { keyword: `%${searchTerm}%` })
    }
    await requu
    .getMany()
    .then((data) => {
        const message = 'La liste des pays a bien été récupérée.';
        return success(res,200,{data}, message);
    }).catch(error => {
        const message = `La liste des pays n'a pas pu être récupérée. Réessayez dans quelques instants.`
        //res.status(500).json({ message, data: error })
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getPays = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Pays).findOne({
        where: {
            id: parseInt(req.params.id),
        },
    })
    .then(pay => {
        if(pay === null) {
          const message = `Le pays demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le pays a bien été trouvé.`
        return success(res,200, pay,message);
    })
    .catch(error => {
        const message = `Le pays n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updatePays = async (req: Request, res: Response) => {
    const media = await myDataSource.getRepository(Pays).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
        },
    }
    )
    if (!media) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce pays existe déjà')
    }
    myDataSource.getRepository(Pays).merge(media,req.body);
    const errors = await validate(media);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Pays).save(media).then(media => {
        const message = `Le pays ${media.id} a bien été modifié.`
        return success(res,200, media,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce pays existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce pays existe déjà')
        }
        const message = `Le pays n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

/* export const deletePays = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Pays', parseInt(req.params.id));
    await myDataSource.getRepository(Pays)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            article:true,
            typePays:true,
        }
        })
    .then(media => {        
        if(media === null) {
          const message = `Le pays demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Ce pays est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce type de pays est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Pays).softRemove(media)
            .then(_ => {
                const message = `Le pays avec l'identifiant n°${media.id} a bien été supprimé.`;
                return success(res,200, media,message);
            })
        }
    }).catch(error => {
        const message = `Le pays n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
*/