import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
//import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";

import { Partenaires } from "../entity/Partenaires";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";


export const createPartenaires = async (req: Request, res: Response) => {
    const partenaireRepo = myDataSource.getRepository(Partenaires);

    const { nom, urlImage } = req.body;

    const partenaire = partenaireRepo.create({nom,urlImage});
    const errors = await validate(partenaire)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Partenaires).save(partenaire)
    .then(partenaire=> {
        const message = `Le partenaire  ${req.body.nom} a bien été créé.`
        return success(res,201, partenaire,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce partenaire existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce partenaire existe déjà');
        }
        const message = `Le partenaire n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })
}

export const getAllPartenaires = async (req: Request, res: Response) => {
    const { searchTerm, searchQueries } = paginationAndRechercheInit(req, Partenaires); 

    const reque = await myDataSource.getRepository(Partenaires)
        .createQueryBuilder('partenaire')
        .where("partenaire.deletedAt IS NULL")

    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
        }));
    }

    reque.getMany() 
        .then((data) => {
            const message = 'La liste des prtenaires a bien été récupérée.';
            return success(res, 200, { data }, message);
        })
        .catch((error) => {
            const message = `La liste des partenaires n'a pas pu être récupérée. Réessayez dans quelques instants.`;
            return generateServerErrorCode(res, 500, error, message);
        });
};
