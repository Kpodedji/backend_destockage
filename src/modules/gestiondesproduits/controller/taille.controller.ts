import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError,isArray,  validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Taille } from "../entity/Taille";
import { Categorie } from "../entity/Categorie";
import { TailleCategorie } from "../entity/TailleCategorie";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

// export const createTaille = async (req: Request, res: Response) => {
//     const taille = myDataSource.getRepository(Taille).create(req.body);
//     const errors = await validate(taille);
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res, 400, errors, message);
//     }
//     let categorieTaille: Categorie[] = [];
//     let categories = req.body.categories;
//     for (let index = 0; index < categories.length; index++) {
//         const categorie = await myDataSource.getRepository(Categorie).findOne({
//             where: { id: parseInt(categories[index]), } });
//         categorieTaille.push(categorie);
//     }

//     if (isArray(taille) ) {
//         taille[0].categories = categorieTaille;
//     } else {
//         var tail : Taille;
//         tail = taille;
//         tail.categories = categorieTaille
//     }
//     await myDataSource.getRepository(Taille).save(tail)
//     .then(taille => {
//         const message = `La taille ${req.body.id} a bien été créé.`
//         return success(res,201, taille,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette taille existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette taille existe déjà.')
//         }
//         const message = `La taille n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

export const createTaille = async (req: Request, res: Response) => {
    const taille = myDataSource.getRepository(Taille).create(req.body);
    // console.log("req.body", req.body);
    //return 0;
    const errors = await validate(taille)
    if (errors.length > 0) {
        
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const artic = await transactionalEntityManager.save(taille);
        var art = null;
        if(isArray(artic)) {
            //categorieId = abo[0].id
        } else {
            const resultrol = artic as Taille
            art = resultrol;
        }
        for(let i=0 ; i<req.body.categories.length ; i++ ){
            const categorie = new TailleCategorie();
            categorie.tailleId = art;
            categorie.categorieId = req.body.categories[i];
            await transactionalEntityManager.save(categorie);
        }
    }).then(taille => {
        const message = `La taille a bien été créée.`
        return success(res,201, taille,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette taille existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette taille existe déjà.')
        }
        const message = `La taille n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllTaille = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Taille).find({
//         relations:{
//             taillecategories:{
//                 categorie:true,
//             },
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des tailles a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des tailles n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllTaille = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Taille);
    let reque = await myDataSource.getRepository(Taille)
    .createQueryBuilder('taille')
    .leftJoinAndSelect('taille.taillecategories', 'taillecategories')
    .leftJoinAndSelect('taillecategories.categorie', 'categorie')
    .where("taille.deletedAt IS NULL");
    if(searchTerm && searchTerm != ""){
        reque.andWhere("(taille.tailleMin LIKE :keyword OR taille.tailleMax LIKE :keyword  OR categorie.name LIKE :keyword)", { keyword: `%${searchTerm}%` })
    }
    // if (searchQueries.length > 0) {
    //     reque.andWhere(new Brackets(qb => {
    //         qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
    //     }));
    // }
    reque.skip(startIndex)
    if(limit>0){
        reque.take(limit)
    }
    
    reque.getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des tailles a bien été récupérée.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des tailles n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getTaille = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Taille).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            taillecategories:{
                categorie:true,
            },
    },
    })
    .then(taille => {
        if(taille === null) {
          const message = `La taille demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La taille a bien été trouvé.`
        return success(res,200, taille,message);
    })
    .catch(error => {
        const message = `La taille n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getCategoriesNotIn = async (req: Request, res: Response) => {
    try {
        const tailleId = req.params.tailleId;

        // Récupérer les catégories associées à la taille
        const taillecategories = await myDataSource.getRepository(TailleCategorie)
            .createQueryBuilder("taillecategorie")
            .leftJoin("taillecategorie.taille", "taille")
            .leftJoinAndSelect("taillecategorie.categorie", "categorie")
            .where("taille.id = :id", { id: tailleId })
            .getMany();

        // Récupérer les catégories non attribuées
        const taillesNotIn = await myDataSource.getRepository(Categorie)
            .createQueryBuilder("categorie")
            .where("categorie.id NOT IN (:ids)", { ids: taillecategories.map(categorie => categorie.categorie.id) })
            .getMany();

        const message = 'Les catégories non attribuées ont été récupérées avec succès.';
        return success(res, 200, taillesNotIn, message);
    } catch (error) {
        const message = `Les catégories non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const createTailleCategorie = async (req: Request, res: Response) => {
    if (req.body.categories.length < 1) {
        return generateServerErrorCode(res, 400, "Aucune liste de catégorie", "Aucune liste de catégorie");
    }
    
    console.log('Données reçues depuis le frontend :', req.body);

    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const categorie = req.body.categories;
        let taillecategories = [];
        if (categorie && req.body.taillesId) {
            console.log('tailleId reçu:', req.body.tailleId);
            console.log('categories reçus:', categorie);
            for (let index = 0; index < categorie.length; index++) {
                const element = new TailleCategorie();
                element.categorieId = parseInt(categorie[index]);
                element.tailleId = req.body.taillesId;
                taillecategories.push(element);
                console.log('Categorie ID ajouté:', element.categorieId);
                console.log('Taille ID associé:', element.tailleId);
            }
            await transactionalEntityManager.save(taillecategories);
            console.log('Les tailles categories ont été sauvegardés avec succès :', taillecategories);
        }
    }).then(categorie => {
        const message = `La catégorie (s) de l'taille a été mis à jour avec succès`;
        console.log('Réponse envoyée au frontend :', { code: 200, message: message });
        return success(res, 200, categorie, message);
    }).catch(error => {
        console.error('Une erreur s\'est produite lors de la sauvegarde des taillecategories :', error);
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


export const deleteTailleCategorie = async (req: Request, res: Response) => {
    await myDataSource.getRepository(TailleCategorie).findOneBy({id: parseInt(req.params.id)}).then(categorie => {  
        if(categorie === null) {
        const message = `La categorie demandé n'existe pas. Réessayez avec un autre identifiant.`
        return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        myDataSource.getRepository(TailleCategorie).softRemove(categorie)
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

export const updateTaille = async (req: Request, res: Response) => {
    const taille = await myDataSource.getRepository(Taille).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            taillecategories:{
                categorie:true,
            },
    },
    }
    )
    if (!taille) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette taille existe déjà')
    }
    myDataSource.getRepository(Taille).merge(taille,req.body);
    const errors = await validate(taille);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Taille).save(taille).then(Taille => {
        const message = `La taille ${taille.id} a bien été modifié.`
        return success(res,200, Taille,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette taille existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette taille existe déjà')
        }
        const message = `La taille n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteTaille = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Taille', parseInt(req.params.id));
    await myDataSource.getRepository(Taille)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        })
    .then(taille => {        
        if(taille === null) {
          const message = `La taille demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette taille est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette taille est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Taille).softRemove(taille)
            .then(_ => {
                const message = `La taille avec l'identifiant n°${taille.id} a bien été supprimé.`;
                return success(res,200, taille,message);
            })
        }
    }).catch(error => {
        const message = `La taille n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
