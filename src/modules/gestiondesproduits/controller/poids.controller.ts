import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Poids } from "../entity/Poids";
import { Categorie } from "../entity/Categorie";
import { PoidsCategorie } from "../entity/PoidsCategorie";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

// export const createPoids = async (req: Request, res: Response) => {
//     const poids = myDataSource.getRepository(Poids).create(req.body);
//     const errors = await validate(poids)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     let categoriePoids: Categorie[] = [];
//     let categories = req.body.categories;
//     for (let index = 0; index < categories.length; index++) {
//         const categorie = await myDataSource.getRepository(Categorie).findOne({
//             where: { id: parseInt(categories[index]), } });
//         categoriePoids.push(categorie);
//     }

//     if (isArray(poids) ) {
//         poids[0].categories = categoriePoids;
//     } else {
//         var poid : Poids;
//         poid = poids;
//         poid.categories = categoriePoids
//     }
//     await myDataSource.getRepository(Poids).save(poid)
//     .then(poids => {
//         const message = `Le poids ${req.body.id} a bien été créé.`
//         return success(res,201, poids,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Ce poids existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Ce poids existe déjà.')
//         }
//         const message = `Le poids n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

export const createPoids = async (req: Request, res: Response) => {
    const poids = myDataSource.getRepository(Poids).create(req.body);
    // console.log("req.body", req.body);
    //return 0;
    const errors = await validate(poids)
    if (errors.length > 0) {

        const message = validateMessage(errors);
        return generateServerErrorCode(res, 400, errors, message)
    }
    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const artic = await transactionalEntityManager.save(poids);
        var art = null;
        if (isArray(artic)) {
            //categorieId = abo[0].id
        } else {
            const resultrol = artic as Poids
            art = resultrol;
        }
        for (let i = 0; i < req.body.categories.length; i++) {
            const categorie = new PoidsCategorie();
            categorie.poidsId = art;
            categorie.categorieId = req.body.categories[i];
            await transactionalEntityManager.save(categorie);
        }
    }).then(poids => {
        const message = `Le poids a bien été créée.`
        return success(res, 201, poids, message);
    })
        .catch(error => {
            if (error instanceof ValidationError) {
                return generateServerErrorCode(res, 400, error, 'Ce poids existe déjà.')
            }
            if (error.code == "ER_DUP_ENTRY") {
                return generateServerErrorCode(res, 400, error, 'Ce poids existe déjà.')
            }
            const message = `Le poids n'a pas pu être ajouté. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}

// export const getAllPoids = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Poids).find({
//         relations:{
//             poidscategories:{
//                 categorie:true,
//             },
//         }
//     })
//     .then((retour) => {
//         const message = 'Le liste des poidss a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `Le liste des poidss n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllPoids = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Poids);
    let reque = await myDataSource.getRepository(Poids)
        .createQueryBuilder('poids')
        .leftJoinAndSelect('poids.poidscategories', 'poidscategories')
        .leftJoinAndSelect('poidscategories.categorie', 'categorie')
        .where("poids.deletedAt IS NULL");
    // if (searchQueries.length > 0) {
    //     reque.andWhere(new Brackets(qb => {
    //         qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
    //     }));
    // }

    if (searchTerm && searchTerm != "") {
        reque.andWhere("(poids.poidsMin LIKE :keyword OR poids.poidsMax LIKE :keyword OR categorie.name LIKE :keyword)", { keyword: `%${searchTerm}%` });
    }
    reque.skip(startIndex)
    if (limit > 0) {
        reque.take(limit)
    }

    reque.getManyAndCount()
        .then(([data, totalElements]) => {
            const message = 'La liste des poids a bien été récupéré.';
            const totalPages = Math.ceil(totalElements / limit);
            return success(res, 200, { data, totalPages, totalElements, limit }, message);
        }).catch(error => {
            const message = `La liste des poids n'a pas pu être récupéré. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const getPoids = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Poids).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            poidscategories: {
                categorie: true,
            },
        }
    })
        .then(poids => {
            if (poids === null) {
                const message = `Le poids demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
            }
            const message = `Le poids a bien été trouvé.`
            return success(res, 200, poids, message);
        })
        .catch(error => {
            const message = `Le poids n'a pas pu être récupéré. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};


export const getCategoriesNotIn = async (req: Request, res: Response) => {
    try {
        const poidsId = req.params.poidsId;

        // Récupération directe des IDs des catégories associées au poids donné
        const categorieIds = await myDataSource.getRepository(PoidsCategorie)
            .createQueryBuilder("poidscategorie")
            .leftJoin("poidscategorie.poids", "poids")
            .where("poids.id = :id", { id: poidsId })
            .select("poidscategorie.categorie.id")
            .getRawMany()
            .then(results => results.map(result =>  result["categorieId"])); // Récupère juste les IDs
        console.log("test0", categorieIds);
        // Récupère les catégories qui ne sont pas dans les IDs précédemment récupérés
        const poidssNotIn = await myDataSource.getRepository(Categorie)
            .createQueryBuilder("categorie")
            .where(categorieIds.length > 0 ? "categorie.id NOT IN (:...ids)" : "1=1", { ids: categorieIds })
            .getMany();
        console.log("test", poidssNotIn);
        const message = 'Les catégories non attribuées ont été récupérées avec succès.';
        return success(res, 200, poidssNotIn, message);
    } catch (error) {
        const message = `Les catégories non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const createPoidsCategorie = async (req: Request, res: Response) => {
    if (req.body.categories.length < 1) {
        return generateServerErrorCode(res, 400, "Aucune liste de catégorie", "Aucune liste de catégorie");
    }

    console.log('Données reçues depuis le frontend :', req.body);

    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const categorie = req.body.categories;
        let poidscategories = [];
        if (categorie && req.body.poidsId) {
            for (let index = 0; index < categorie.length; index++) {
                const element = new PoidsCategorie();
                element.categorieId = parseInt(categorie[index]);
                element.poidsId = req.body.poidsId;
                poidscategories.push(element);
                console.log('Categorie ID ajouté:', element.categorieId);
                console.log('Poids ID associé:', element.poidsId);
            }
            await transactionalEntityManager.save(poidscategories);
            console.log('Les poidss categories ont été sauvegardés avec succès :', poidscategories);
        }
    }).then(categorie => {
        const message = `La catégorie (s) de l'poids a été mis à jour avec succès`;
        console.log('Réponse envoyée au frontend :', { code: 200, message: message });
        return success(res, 200, categorie, message);
    }).catch(error => {
        console.error('Une erreur s\'est produite lors de la sauvegarde des poidscategories :', error);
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


export const deletePoidsCategorie = async (req: Request, res: Response) => {
    await myDataSource.getRepository(PoidsCategorie).findOneBy({ id: parseInt(req.params.id) }).then(categorie => {
        if (categorie === null) {
            const message = `Le poids demandé n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
        }
        myDataSource.getRepository(PoidsCategorie).softRemove(categorie)
            .then(_ => {
                const message = `Le poids a bien été supprimé.`;
                return success(res, 200, categorie, message);
            })
    })
        .catch(error => {
            const message = `La categorie n'a pas pu être supprimé. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}

export const updatePoids = async (req: Request, res: Response) => {
    const poids = await myDataSource.getRepository(Poids).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            },
            relations: {
                poidscategories: {
                    categorie: true,
                },
            }
        }
    )
    if (!poids) {
        return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce poids existe déjà')
    }
    myDataSource.getRepository(Poids).merge(poids, req.body);
    const errors = await validate(poids);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res, 400, errors, message)
    }
    await myDataSource.getRepository(Poids).save(poids).then(Poids => {
        const message = `Le poids ${poids.id} a bien été modifié.`
        return success(res, 200, Poids, message);
    }).catch(error => {
        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Ce poids existe déjà')
        }
        if (error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Ce poids existe déjà')
        }
        const message = `Le poids n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res, 500, error, message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deletePoids = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Poids', parseInt(req.params.id));
    await myDataSource.getRepository(Poids)
        .findOne({
            where: {
                id: parseInt(req.params.id)
            },
            relations: {
                poidscategories: {
                    categorie: true,
                },
            }
        })
        .then(poids => {
            if (poids === null) {
                const message = `Le poids demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
            }

            if (resultat) {
                const message = `Ce poids est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
                return generateServerErrorCode(res, 400, "Ce poids est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.", message);
            } else {
                myDataSource.getRepository(Poids).softRemove(poids)
                    .then(_ => {
                        const message = `Le poids a bien été supprimé.`;
                        return success(res, 200, poids, message);
                    })
            }
        }).catch(error => {
            const message = `Le poids n'a pas pu être supprimé. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}
