import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
//import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets, IsNull, Not } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import {Service } from "../entity/Service";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";


export const createService = async (req: Request, res: Response) => {
    if(req["files"]){
        for(let i in req["files"]){
            req.body[i] = req["files"][i][0].originalname;
         }  
    }
    const service = myDataSource.getRepository(Service).create(req.body);
    console.log('Categorie Service', service)
    const errors = await validate(service)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Service).save(service)
    .then(service=> {
        const message = `Le Service ${req.body.nom} a bien été créée.`
        return success(res,201, service ,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce service existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce service existe déjà');
        }
        const message = `Le service n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })
}

export const getAllServices  = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Service);

    let reque = await myDataSource.getRepository(Service)
        .createQueryBuilder('service')
        .where("service.deletedAt IS NULL");

    if (searchTerm) {
        reque.andWhere(new Brackets(qb => {
            qb.where(
                'service.id LIKE :keyword OR ' +
                'service.nom LIKE :keyword OR ' +
                'service.description LIKE :keyword', 
                { keyword: `%${searchTerm}%` }
            );
        }));
    }

    
    if(parseInt(req.query.limit as string) > 0){
        //console.log(limit,"limitlimitlimitlimitlimitlimit");
        reque.skip(startIndex);
        reque.take(limit);
    }
    reque.getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des services a bien été récupérée.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res, 200, { data, totalPages, totalElements, limit }, message);
    }).catch(error => {
        const message = `La liste des services n'a pas pu être récupérée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    });
};

export const getAllServicesChild = async (req: Request, res: Response) => {

    await myDataSource.getRepository(Service).find({
        where: {
            service: Not(IsNull()),
        },
        order: {
            id: "DESC",
        },
        relations:{
            service:true
        }
    })
    .then(services => {
       const message = "Récuperation du service effectué succès";
        return success(res,200,services, message);
    }).catch(error => {
        const message = `La liste des services n'a pas pu être récupérée. Réessayez dans quelques instants.`;
        //res.status(500).json({ message, data: error })
        return generateServerErrorCode(res,500,error,message)
    })
};


export const getService = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Service).findOne(
      { where: {
            id: parseInt(req.params.id)
        },
        relations:{
            service:true,
            sousServices:true
        }
    })
    .then(categorieService => {
        if(categorieService === null) {
          const message = `Le Service demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le service a bien été trouvé.`
        return success(res,200, categorieService,message);
    })
    .catch(error => {
        const message = `Le service  n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

// export const updateCategorieArticle = async (req: Request, res: Response) => {
//     console.log("")
//     const categorieArticle = await myDataSource.getRepository(CategorieArticle).findOneBy({id: parseInt(req.params.id),})
//     if (!categorieArticle) {
//         return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette catégorie existe déjà')
//     }
//     myDataSource.getRepository(CategorieArticle).merge(categorieArticle,req.body);
//     const errors = await validate(categorieArticle)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     await myDataSource.getRepository(CategorieArticle).save(categorieArticle).then(CategorieArticle => {
//         const message = `La catégorie ${req.body.nom} a bien été modifiée.`
//         return success(res,200, categorieArticle,message);
//     }).catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette catégorie existe déjà')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette catégorie existe déjà')
//         }
//         const message = `La catégorie n'a pas pu être ajoutée. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//         // res.status(500).json({ message, data: error }) 
//     })
// }

export const updateService = async (req: Request, res: Response) => {
    try {
        const service = await myDataSource.getRepository(Service).findOne({
            where: {
                id: parseInt(req.params.id),
            },
        });

        if(!service) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce service existe déjà');
        }

        if(req["files"]){
            for(let i in req["files"]){
                console.log("IIIIIIII",req["files"][i]);
                req.body[i] = req["files"][i][0].originalname;
            }
        }
        myDataSource.getRepository(Service).merge(service, req.body);

        const errors = await validate(service);
        if (errors.length > 0) {
            const message = validateMessage(errors);
            return generateServerErrorCode(res, 400, errors, message);
        }

        await myDataSource.getRepository(Service).update(service.id, service);

        const successMessage = `Le service ${service.id} a bien été modifié.`;
        return success(res, 200, service, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le service n'a pas pu être modifié. Réessayez dans quelques instants.`);
    }
    
}
  
export const deleteService= async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Service', parseInt(req.params.id));
    await myDataSource.getRepository(Service).findOneBy({id: parseInt(req.params.id)}).then(service => {        
        if(service === null) {
          const message = `Le service demandée n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        if(resultat){
            const message = `Ce service est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette categorie d'abonné est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Service).softRemove(service)
            .then(_ => {
                const message = `Le service ${service.nom}  a bien été supprimé.`;
                return success(res,200, service,message);
            })
        }
    }).catch(error => {
        const message = `Le service n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
