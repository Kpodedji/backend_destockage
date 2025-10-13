import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Model } from "../entity/Model";
import { Categorie } from "../entity/Categorie";
import { ModeleCategorie } from "../entity/ModeleCategorie";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

// export const createModel = async (req: Request, res: Response) => {
//     const modele = myDataSource.getRepository(Model).create(req.body);
//     const errors = await validate(modele)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     let categorieModel: Categorie[] = [];
//     let categories = req.body.categories;
//     for (let index = 0; index < categories.length; index++) {
//         const categorie = await myDataSource.getRepository(Categorie).findOne({
//             where: { id: parseInt(categories[index]), } });
//         categorieModel.push(categorie);
//     }

//     if (isArray(modele) ) {
//         modele[0].categories = categorieModel;
//     } else {
//         var mod : Model;
//         mod = modele;
//         mod.categories = categorieModel
//     }
//     await myDataSource.getRepository(Model).save(mod)
//     .then(modele => {
//         const message = `Le modele ${req.body.id} a bien été créé.`
//         return success(res,201, modele,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Ce modele existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Ce modele existe déjà.')
//         }
//         const message = `Le modele n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

export const createModel = async (req: Request, res: Response) => {
    const modele = myDataSource.getRepository(Model).create(req.body);
    // console.log("req.body", req.body);
    //return 0;
    const errors = await validate(modele)
    if (errors.length > 0) {
        
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const artic = await transactionalEntityManager.save(modele);
        var art = null;
        if(isArray(artic)) {
            //categorieId = abo[0].id
        } else {
            const resultrol = artic as Model
            art = resultrol;
        }
        for(let i=0 ; i<req.body.categories.length ; i++ ){
            const categorie = new ModeleCategorie();
            categorie.modeleId = art;
            categorie.categorieId = req.body.categories[i];
            await transactionalEntityManager.save(categorie);
        }
    }).then(modele => {
        const message = `Le modele a bien été créée.`
        return success(res,201, modele,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce modele existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce modele existe déjà.')
        }
        const message = `Le modele n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllModel = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Model).find({
//         relations:{
//             produits:true,
//             modelecategories:{
//                 categorie:true,
//             },
//             marque:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des modeles a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des modeles n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllModel = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Model);
    let reque = await myDataSource.getRepository(Model)
    .createQueryBuilder('model')
    .leftJoinAndSelect('model.produits', 'produits')
    .leftJoinAndSelect('model.modelecategories', 'modelecategories')
    .leftJoinAndSelect('modelecategories.categorie', 'categorie')
    .leftJoinAndSelect('model.marque', 'marque')
    .where("model.deletedAt IS NULL");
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
        const message = 'La liste des models a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des models n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getModel = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Model).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            produits:true,
            modelecategories:{
                categorie:true,
            },
            marque:true,
    },
    })
    .then(modele => {
        if(modele === null) {
          const message = `Le modele demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le modele a bien été trouvé.`
        return success(res,200, modele,message);
    })
    .catch(error => {
        const message = `Le modele n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const getCategoriesNotIn = async (req: Request, res: Response) => {
    try {
        const modeleId = req.params.modeleId;

        const modelecategories = await myDataSource.getRepository(ModeleCategorie)
            .createQueryBuilder("modelecategorie")
            .leftJoin("modelecategorie.modele", "modele")
            .leftJoinAndSelect("modelecategorie.categorie", "categorie")
            .where("modele.id = :id", { id: modeleId })
            .getMany();

        const modelesNotIn = await myDataSource.getRepository(Categorie)
            .createQueryBuilder("categorie")
            .where("categorie.id NOT IN (:ids)", { ids: modelecategories.map(categorie => categorie.categorie.id) })
            .getMany();

        const message = 'Les catégories non attribuées ont été récupérées avec succès.';
        return success(res, 200, modelesNotIn, message);
    } catch (error) {
        const message = `Les catégories non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const createModeleCategorie = async (req: Request, res: Response) => {
    if (req.body.categories.length < 1) {
        return generateServerErrorCode(res, 400, "Aucune liste de catégorie", "Aucune liste de catégorie");
    }
    
    console.log('Données reçues depuis le frontend :', req.body);

    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const categorie = req.body.categories;
        let modelecategories = [];
        if (categorie && req.body.modeleId) {
            console.log('modeleId reçu:', req.body.modeleId);
            console.log('categories reçus:', categorie);
            for (let index = 0; index < categorie.length; index++) {
                const element = new ModeleCategorie();
                element.categorieId = parseInt(categorie[index]);
                element.modeleId = req.body.modeleId;
                modelecategories.push(element);
                console.log('Categorie ID ajouté:', element.categorieId);
                console.log('Modele ID associé:', element.modeleId);
            }
            await transactionalEntityManager.save(modelecategories);
            console.log('Les modeles categories ont été sauvegardés avec succès :', modelecategories);
        }
    }).then(categorie => {
        const message = `La catégorie (s) de l'modele a été mis à jour avec succès`;
        console.log('Réponse envoyée au frontend :', { code: 200, message: message });
        return success(res, 200, categorie, message);
    }).catch(error => {
        console.error('Une erreur s\'est produite lors de la sauvegarde des modelecategories :', error);
        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Ce categorie existe déjà');
        }
        if (error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Ce categorie existe déjà');
        }
        const message = `La catégorie n'a pas pu être ajouté. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    });
};


export const deleteModeleCategorie = async (req: Request, res: Response) => {
    await myDataSource.getRepository(ModeleCategorie).findOneBy({id: parseInt(req.params.id)}).then(categorie => {  
        console.log('rkfez', categorie)      
        if(categorie === null) {
        const message = `La categorie demandé n'existe pas. Réessayez avec un autre identifiant.`
        return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        myDataSource.getRepository(ModeleCategorie).softRemove(categorie)
        .then(_ => {
            const message = `La categorie avec l'identifiant n°${req.params.id} a bien été supprimé.`;
            return success(res,200, categorie,message);
        })
    })
    .catch(error => {
        const message = `La categorie n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const updateModel = async (req: Request, res: Response) => {
    const modele = await myDataSource.getRepository(Model).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            produits:true,
            modelecategories:{
                categorie:true,
            },
            marque:true,
        },
    }
    )
    if (!modele) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce modele existe déjà')
    }
    myDataSource.getRepository(Model).merge(modele,req.body);
    const errors = await validate(modele);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Model).save(modele).then(Model => {
        const message = `Le modele ${modele.id} a bien été modifié.`
        return success(res,200, Model,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce modele existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce modele existe déjà')
        }
        const message = `Le modele n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteModel = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Model', parseInt(req.params.id));
    await myDataSource.getRepository(Model)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            produits:true,
            modelecategories:{
                categorie:true,
            },
            marque:true,
        }
        })
    .then(modele => {        
        if(modele === null) {
          const message = `Le modele demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Ce modele est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce modele est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Model).softRemove(modele)
            .then(_ => {
                const message = `Le modele avec l'identifiant n°${modele.id} a bien été supprimé.`;
                return success(res,200, modele,message);
            })
        }
    }).catch(error => {
        const message = `Le modele n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
