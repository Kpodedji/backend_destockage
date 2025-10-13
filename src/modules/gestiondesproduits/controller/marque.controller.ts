import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Marque } from "../entity/Marque";
import { Categorie } from "../entity/Categorie";
import { MarqueCategorie } from "../entity/MarqueCategorie";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createMarque = async (req: Request, res: Response) => {
    const marque = myDataSource.getRepository(Marque).create(req.body);
    // console.log("req.body", req.body);
    //return 0;
    const errors = await validate(marque)
    if (errors.length > 0) {
        
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const artic = await transactionalEntityManager.save(marque);
        var art = null;
        if(isArray(artic)) {
            //categorieId = abo[0].id
        } else {
            const resultrol = artic as Marque
            art = resultrol;
        }
        for(let i=0 ; i<req.body.categories.length ; i++ ){
            const categorie = new MarqueCategorie();
            categorie.marqueId = art;
            categorie.categorieId = req.body.categories[i];
            await transactionalEntityManager.save(categorie);
        }
    }).then(marque => {
        const message = `La marque a bien été créée.`
        return success(res,201, marque,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette marque existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette marque existe déjà.')
        }
        const message = `La marque n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const createMarque = async (req: Request, res: Response) => {
//     const marque = myDataSource.getRepository(Marque).create(req.body);
//     const errors = await validate(marque)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     let categorieMarque: Categorie[] = [];
//     let categories = req.body.categories;
//     for (let index = 0; index < categories.length; index++) {
//         const categorie = await myDataSource.getRepository(Categorie).findOne({
//             where: { id: parseInt(categories[index]), } });
//         categorieMarque.push(categorie);
//     }

//     if (isArray(marque) ) {
//         marque[0].categories = categorieMarque;
//     } else {
//         var marq : Marque;
//         marq = marque;
//         marq.categories = categorieMarque
//     }
//     await myDataSource.getRepository(Marque).save(marque)
//     .then(marque => {
//         const message = `La marque ${req.body.id} a bien été créé.`
//         return success(res,201, marque,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette marque existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette marque existe déjà.')
//         }
//         const message = `La marque n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

// export const getAllMarque = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Marque).find({
//         relations:{
//             produits:true,
//             marquecategories:{
//                 categorie:true,
//             },
//             models:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des marques a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des marques n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllMarque = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Marque);
    let reque = await myDataSource.getRepository(Marque)
    .createQueryBuilder('marque')
   // .leftJoinAndSelect('marque.products', 'products')
    .leftJoinAndSelect('marque.marquecategories', 'marquecategories')
    .leftJoinAndSelect('marquecategories.categorie', 'categorie')
    .leftJoinAndSelect('marque.models', 'models')
    .where("marque.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    if(limit > 0){
        reque.take(limit);
    }
    reque.getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des marques a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des marques n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getMarque = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Marque).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            products:true,
            marquecategories:{
                categorie:true,
            },
            models:true,
    },
    })
    .then(marque => {
        if(marque === null) {
          const message = `La marque demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La marque a bien été trouvé.`
        return success(res,200, marque,message);
    })
    .catch(error => {
        const message = `La marque n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

// export const getCategoriesNotIn = async (req: Request, res: Response) => {
//     try {
//       const marqueId = req.params.marqueId;
//       console.log('fjfokfe', marqueId)
  
//       const marquecategories = await myDataSource.getRepository(Categorie)
//         .createQueryBuilder("categorie")
//         .select("categorie.id")
//         .leftJoinAndSelect("categorie.marquecategories", "marquecategorie")
//         .leftJoinAndSelect("marquecategorie.marque", "marque")
//         .where("marque.id = :id", { id: marqueId })
//         .getMany();
//         console.log('fjfokfe', marquecategories)

//         const categoryIds = marquecategories.map(categorie => categorie.id);

//         const marquesNotIn = await myDataSource.getRepository(Categorie)
//         .createQueryBuilder("categorie")
//         .where(`categorie.id NOT IN (:...ids)`, { ids: categoryIds })
//         .getMany();

//         // const marquesNotIn = await myDataSource.getRepository(Categorie)
//         //     .createQueryBuilder("categorie")
//         //     .where(`categorie.id NOT IN (:...ids)`, { ids: marquecategories.map(categorie => categorie.id) })
//         //     .getMany();
  
//       const message = 'Les categories non attribués ont été récupérés avec succès.';
//       console.log('fjfokfe', marquesNotIn)
//       return success(res, 200, marquesNotIn, message);
//     } catch (error) {
//       const message = `Les categories non attribués n'ont pas pu être récupérés. Réessayez dans quelques instants.`;
//       return generateServerErrorCode(res, 500, error, message);

//     }
//   };

export const getCategoriesNotIn = async (req: Request, res: Response) => {
    try {
        const marqueId = req.params.marqueId;

        // Récupérer les catégories associées à la marque
        const marquecategories = await myDataSource.getRepository(MarqueCategorie)
            .createQueryBuilder("marquecategorie")
            .leftJoin("marquecategorie.marque", "marque")
            .leftJoinAndSelect("marquecategorie.categorie", "categorie")
            .where("marque.id = :id", { id: marqueId })
            .getMany();

        // Récupérer les catégories non attribuées
        const marquesNotIn = await myDataSource.getRepository(Categorie)
            .createQueryBuilder("categorie")
            .where("categorie.id NOT IN (:ids)", { ids: marquecategories.map(categorie => categorie.categorie.id) })
            .getMany();

        const message = 'Les catégories non attribuées ont été récupérées avec succès.';
        return success(res, 200, marquesNotIn, message);
    } catch (error) {
        const message = `Les catégories non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const createMarqueCategorie = async (req: Request, res: Response) => {
    if (req.body.categories.length < 1) {
        return generateServerErrorCode(res, 400, "Aucune liste de catégorie", "Aucune liste de catégorie");
    }
    
    console.log('Données reçues depuis le frontend :', req.body);

    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const categorie = req.body.categories;
        let marquecategories = [];
        if (categorie && req.body.marqueId) {
            console.log('marqueId reçu:', req.body.marqueId);
            console.log('categories reçus:', categorie);
            for (let index = 0; index < categorie.length; index++) {
                const element = new MarqueCategorie();
                element.categorieId = parseInt(categorie[index]);
                element.marqueId = req.body.marqueId;
                marquecategories.push(element);
                console.log('Categorie ID ajouté:', element.categorieId);
                console.log('Marque ID associé:', element.marqueId);
            }
            await transactionalEntityManager.save(marquecategories);
            console.log('Les marques categories ont été sauvegardés avec succès :', marquecategories);
        }
    }).then(categorie => {
        const message = `La catégorie (s) de l'marque a été mis à jour avec succès`;
        console.log('Réponse envoyée au frontend :', { code: 200, message: message });
        return success(res, 200, categorie, message);
    }).catch(error => {
        console.error('Une erreur s\'est produite lors de la sauvegarde des marquecategories :', error);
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


export const deleteMarqueCategorie = async (req: Request, res: Response) => {
    await myDataSource.getRepository(MarqueCategorie).findOneBy({id: parseInt(req.params.id)}).then(categorie => {  
        console.log('rkfez', categorie)      
        if(categorie === null) {
        const message = `La categorie demandé n'existe pas. Réessayez avec un autre identifiant.`
        return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        myDataSource.getRepository(MarqueCategorie).softRemove(categorie)
        .then(_ => {
            const message = `La categorie avec l'identifiant n°${categorie} a bien été supprimé.`;
            return success(res,200, categorie,message);
        })
    })
    .catch(error => {
        const message = `La categorie n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const updateMarque = async (req: Request, res: Response) => {
    const marque = await myDataSource.getRepository(Marque).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            products:true,
            marquecategories:{
                categorie:true,
            },
            models:true,
        },
    }
    )
    if (!marque) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette marque existe déjà')
    }
    myDataSource.getRepository(Marque).merge(marque,req.body);
    const errors = await validate(marque);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Marque).save(marque).then(Marque => {
        const message = `La marque ${marque.id} a bien été modifié.`
        return success(res,200, Marque,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette marque existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette marque existe déjà')
        }
        const message = `La marque n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteMarque = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('MarqueCategorie', parseInt(req.params.id));
    await myDataSource.getRepository(Marque)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            products:true,
            marquecategories:{
                categorie:true,
            },
            models:true,
        }
        })
    .then(marque => {        
        if(marque === null) {
          const message = `La marque demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette marque est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette marque est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Marque).softRemove(marque)
            .then(_ => {
                const message = `La marque avec l'identifiant n°${marque.id} a bien été supprimé.`;
                return success(res,200, marque,message);
            })
        }
    }).catch(error => {
        const message = `La marque n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
