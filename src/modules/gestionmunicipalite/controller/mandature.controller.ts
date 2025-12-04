import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Mandature } from "../entity/mandature";
import { Brackets } from "typeorm";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";



export const createMandature= async (req: Request, res: Response) => {
    const mandature= myDataSource.getRepository(Mandature);
    const { libelle, dateDebut, dateFin}= req.body;

    const manda= mandature.create({libelle, dateDebut, dateFin});
    const errors= await validate(manda)
    if(errors.length > 0) {
        const message= validateMessage(errors);
        return generateServerErrorCode(res, 400, errors, message)
    }
    await myDataSource.getRepository(Mandature).save(manda)
    .then(manda =>{
        const message= ` La mandature ${req.body.nom} a bien été créé.`
        return success(res,201, manda,message);
    })
    .catch(error  => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette mandature existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette mandature existe déjà');
        }
        const message = `La mandature n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })

}

export const getAllMandature = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Mandature);

  try {
    // Création du QueryBuilder
    let reque = myDataSource
      .getRepository(Mandature)
      .createQueryBuilder("mandature")
      .where("mandature.deletedAt IS NULL");

    // Gestion de la recherche
    if (searchQueries.length > 0) {
      reque.andWhere(
        new Brackets((qb) => {
          qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
        })
      );
    }

    //Pagination
    reque.skip(startIndex).take(limit);

    //Exécution + comptage
    const [data, totalElements] = await reque
      .orderBy("mandature.id", "DESC")
      .getManyAndCount();

    //Calcul du total de pages
    const totalPages = Math.ceil(totalElements / limit);

    // Réponse standardisée
    const message = "La liste des mandatures a bien été récupérée.";
    return success(res, 200, { data, totalPages, totalElements, limit }, message);
  } catch (error) {
    const message = "La liste des mandatures n'a pas pu être récupérée. Réessayez dans quelques instants.";
    return generateServerErrorCode(res, 500, error, message);
  }
};


export const getAllMandatures = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Mandature);

  try {
    // Création du QueryBuilder
    let reque = myDataSource
      .getRepository(Mandature)
      .createQueryBuilder("mandature")
      .where("mandature.deletedAt IS NULL");

    // Gestion de la recherche
    if (searchQueries.length > 0) {
      reque.andWhere(
        new Brackets((qb) => {
          qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
        })
      );
    }

    //Pagination
    reque.skip(startIndex).take(limit);

    //Exécution + comptage
    const [data, totalElements] = await reque
      .orderBy("mandature.id", "ASC")
      .getManyAndCount();

    //Calcul du total de pages
    const totalPages = Math.ceil(totalElements / limit);

    // Réponse standardisée
    const message = "La liste des mandatures a bien été récupérée.";
    return success(res, 200, { data, totalPages, totalElements, limit }, message);
  } catch (error) {
    const message = "La liste des mandatures n'a pas pu être récupérée. Réessayez dans quelques instants.";
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const getMandature= async (req: Request, res: Response) => {
    await myDataSource.getRepository(Mandature).findOne({
        where: {
                id: parseInt(req.params.id),
            }
    }) .then(mandature => {
        if(mandature === null) {
            const message= `La mandature demandée n'existe pas. Réessayez avec un autre identifiant`
            return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La mandature a bien été trouvée.`
        return success(res,200, mandature,message);
    }).catch(error => {
        const message= ` La mandature n'a pas pu etre récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const  updateMandature= async (req: Request, res: Response) => {
     const mandature= await myDataSource.getRepository(Mandature).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            }
        }
     )
     console.log("sdddd", mandature);
        if (!mandature) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette mandature  existe déjà')
        }
        myDataSource.getRepository(Mandature).merge(mandature, req.body);
        const errors= await validate(mandature);
        if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Mandature).save(mandature).then(mandature => {
        const message= `La mandature  ${mandature.id} a bien été modifiée`;
        return success(res,200,mandature,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette manddature existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette mandature existe déjà')
        }
        const message = `La mandature n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const deleteMandature = async (req: Request, res: Response) => {
   const mandature= await myDataSource.getRepository(Mandature).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            }
        }
     ) .then(mandature => {
        if(mandature === null) {
            const message= `La mandature demandée n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
         else {
            myDataSource.getRepository(Mandature).softRemove(mandature)
            .then(_ => {
                const message= `La mandature avec l'identifiant n°${mandature.id} a bien été supprimé`
                return success(res,200, mandature,message);
            })
        }
     }).catch(error => {
        const message = `La mandature n'a pas pu être supprimée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}