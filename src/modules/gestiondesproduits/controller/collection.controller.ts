import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets, EntityManager, In } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Collection } from "../entity/Collection";
import { Produit } from "../entity/Produit";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

// export const createCollection = async (req: Request, res: Response) => {
//     const collection = myDataSource.getRepository(Collection).create(req.body);
//     const errors = await validate(collection)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     await myDataSource.getRepository(Collection).save(collection)
//     .then(collection => {
//         const message = `La collection ${req.body.id} a bien été créée.`
//         return success(res,201,collection,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette collection  existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette collection  existe déjà.')
//         }
//         const message = `La collection n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

// export const createCollection = async (req: Request, res: Response) => {
//     const collection = myDataSource.getRepository(Collection).create(req.body);
//     const errors = await validate(collection)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     await myDataSource.manager.transaction(async (transactionalEntityManager) => {
//         const artic = await transactionalEntityManager.save(collection);
//         var art = null;
//         if(isArray(artic)) {
//         } else {
//             const resultrol = artic as Collection
//             art = resultrol;
//         }
//         for(let i=0 ; i<req.body.produits.length ; i++ ){
//             const produit = new CollectionProduit();
//             produit.collectionId = art;
//             produit.produitId = req.body.produits[i];
//             await transactionalEntityManager.save(produit);
//         }
//     }).then(collection => {
//         const message = `La collection a bien été créée.`
//         return success(res,201, collection,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette collection existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette collection existe déjà.')
//         }
//         const message = `La collection n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

// export const createCollection = async (req: Request, res: Response) => {
//     const collection = myDataSource.getRepository(Collection).create(req.body);
//     const errors = await validate(collection);
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res, 400, errors, message);
//     }

//     await myDataSource.manager.transaction(async (transactionalEntityManager) => {
//         const savedCollection = await transactionalEntityManager.save(collection);
        
//         if (req.body.produits && req.body.produits.length > 0) {
//             for (let i = 0; i < req.body.produits.length; i++) {
//                 const produitId = req.body.produits[i];
//                 const produit = await transactionalEntityManager.findOneByOrFail(Produit, { id: produitId });
                
//                 const collectionProduit = new CollectionProduit();
//                 collectionProduit.collection = savedCollection;
//                 collectionProduit.produit = produit;
                
//                 await transactionalEntityManager.save(CollectionProduit, collectionProduit);
//             }
//         }

//     }).then(() => {
//         const message = `La collection a bien été créée.`;
//         return success(res, 201, collection, message);
//     })
//     .catch(error => {
//         if (error instanceof ValidationError) {
//             return generateServerErrorCode(res, 400, error, 'Cette collection existe déjà.');
//         }
//         if (error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res, 400, error, 'Cette collection existe déjà.');
//         }
//         const message = `La collection n'a pas pu être ajoutée. Réessayez dans quelques instants.`;
//         return generateServerErrorCode(res, 500, error, message);
//     });
// };

export const createCollection = async (req, res) => {
    const { name, slug, produits } = req.body;

    try {
        const insertCollectionQuery = `
            INSERT INTO collection (name, slug)
            VALUES (?, ?)
        `;
        const insertCollectionParams = [name, slug];
        const collectionResult = await myDataSource.query(insertCollectionQuery, insertCollectionParams);

        const collectionId = collectionResult.insertId;

        if (produits && produits.length > 0) {
            const insertCollectionProductsQuery = `
                INSERT INTO collection_products (collectionId, produitId)
                VALUES (?, ?)
            `;
            for (const produitId of produits) {
                await myDataSource.query(insertCollectionProductsQuery, [collectionId, produitId]);
            }
        }

        const message = `La collection a bien été créée.`;
        return success(res, 201, { id: collectionId, name, slug, produits }, message);
    } catch (error) {
        console.error('Erreur lors de la création de la collection :', error);
        return generateServerErrorCode(res, 500, error, 'La collection n\'a pas pu être ajoutée. Réessayez dans quelques instants.');
    }
};

// export const getAllCollection = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Collection).find({
//         relations:{
//             collectionproduits:{
//                 produit:true,
//             },
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des collections a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des collections n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllCollection = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Collection);
    let reque = await myDataSource.getRepository(Collection)
    .createQueryBuilder('collection')
    .leftJoinAndSelect("collection.products", "products")
    .where("collection.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des collections a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des collections n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getCollection = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Collection).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: ['products']
    })
    .then(collection => {
        if(collection === null) {
          const message = `La collection demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La collection a bien été trouvée.`
        return success(res,200, collection,message);
    })
    .catch(error => {
        const message = `La collection n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getProduitsNotIn = async (req: Request, res: Response) => {
    try {
        const collectionId = req.params.collectionId;

        const collectionProduits = await myDataSource
            .query(`
                SELECT p.id, p.title
                FROM produit p
                LEFT JOIN collection_products cp ON p.id = cp.produitId
                WHERE cp.collectionId = ?
            `, [collectionId]);

        const tousLesProduits = await myDataSource
            .query(`
                SELECT *
                FROM produit
                WHERE produit.deletedAt is NULL
            `);

        const produitsNonAssocies = tousLesProduits.filter(prod =>
            !collectionProduits.some((cp: any) => cp.id === prod.id)
        );

        const message = 'Les produits non attribués ont été récupérés avec succès.';
        return res.status(200).json({
            success: true,
            data: produitsNonAssocies,
            message: message,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des produits non attribués :', error);
        const message = `Les produits non attribués n'ont pas pu être récupérés. Réessayez dans quelques instants.`;
        return res.status(500).json({
            success: false,
            message: message,
        });
    }
};


export const createCollectionProduit = async (req: Request, res: Response) => {
    const { collectionId, produits } = req.body;

    if (!produits || !Array.isArray(produits) || produits.length === 0) {
        return generateServerErrorCode(res, 400, "Aucune liste de produits fournie", "Aucune liste de produits");
    }

    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const insertCollectionProduitsQuery = `
                INSERT INTO collection_products (collectionId, produitId)
                VALUES ${produits.map((produitId: number) => `(${collectionId}, ${produitId})`).join(',')};
            `;
            await transactionalEntityManager.query(insertCollectionProduitsQuery);
        });

        const message = `Les produits de la collection ont été mis à jour avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produite lors de la sauvegarde des produits de la collection :', error);

        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Une erreur de validation est survenue');
        }
        if (error.code === "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'La relation collection-produit existe déjà');
        }

        const message = `Les produits de la collection n'ont pas pu être mis à jour. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};


export const deleteCollectionProduit = async (req: Request, res: Response) => {
    const { collectionId, produitId } = req.params;

    console.log(`Suppression de la relation collectionId: ${collectionId}, produitId: ${produitId}`);

    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const deleteCollectionProduitQuery = `
                DELETE FROM collection_products
                WHERE collectionId = ? AND produitId = ?;
            `;
            await transactionalEntityManager.query(deleteCollectionProduitQuery, [collectionId, produitId]);
        });

        const message = `Le produit de la collection a été supprimé avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produite lors de la suppression du produit de la collection :', error);

        const message = `Le produit de la collection n'a pas pu être supprimé. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

// export const getProduitsNotIn = async (req: Request, res: Response) => {
//     try {
//         const collectionId = req.params.collectionId;

//         const collectionproduits = await myDataSource.getRepository(CollectionProduit)
//             .createQueryBuilder("collectionproduit")
//             .leftJoin("collectionproduit.collection", "collection")
//             .leftJoinAndSelect("collectionproduit.produit", "produit")
//             .where("collection.id = :id", { id: collectionId })
//             .getMany();

//         const collectionsNotIn = await myDataSource.getRepository(Produit)
//             .createQueryBuilder("produit")
//             .where("produit.id NOT IN (:ids)", { ids: collectionproduits.map(produit => produit.produit.id) })
//             .getMany();

//         const message = 'Les produits non attribuées ont été récupérées avec succès.';
//         return success(res, 200, collectionsNotIn, message);
//     } catch (error) {
//         const message = `Les produits non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
//         return generateServerErrorCode(res, 500, error, message);
//     }
// };

// export const createCollectionProduit = async (req: Request, res: Response) => {
//     if (req.body.produits.length < 1) {
//         return generateServerErrorCode(res, 400, "Aucune liste de produit", "Aucune liste de produit");
//     }
    
//     console.log('Données reçues depuis le frontend :', req.body);

//     await myDataSource.manager.transaction(async (transactionalEntityManager) => {
//         const produit = req.body.produits;
//         let collectionproduits = [];
//         if (produit && req.body.collectionId) {
//             console.log('collectionId reçu:', req.body.collectionId);
//             console.log('produits reçus:', produit);
//             for (let index = 0; index < produit.length; index++) {
//                 const element = new CollectionProduit();
//                 element.produitId = parseInt(produit[index]);
//                 element.collectionId = req.body.collectionId;
//                 collectionproduits.push(element);
//                 console.log('Produit ID ajouté:', element.produitId);
//                 console.log('Collection ID associé:', element.collectionId);
//             }
//             await transactionalEntityManager.save(collectionproduits);
//             console.log('Les collections produits ont été sauvegardés avec succès :', collectionproduits);
//         }
//     }).then(produit => {
//         const message = `La collection a été mis à jour avec succès`;
//         console.log('Réponse envoyée au frontend :', { code: 200, message: message });
//         return success(res, 200, produit, message);
//     }).catch(error => {
//         console.error('Une erreur s\'est produite lors de la sauvegarde des collectionproduits :', error);
//         if (error instanceof ValidationError) {
//             return generateServerErrorCode(res, 400, error, 'Ce produit existe déjà');
//         }
//         if (error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res, 400, error, 'Ce produit existe déjà');
//         }
//         const message = `Le produit n'a pas pu être ajouté. Réessayez dans quelques instants.`;
//         return generateServerErrorCode(res, 500, error, message);
//     });
// };


// export const deleteCollectionProduit = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(CollectionProduit).findOneBy({id: parseInt(req.params.id)}).then(produit => {  
//         console.log('rkfez', produit)      
//         if(produit === null) {
//         const message = `La produit demandé n'existe pas. Réessayez avec un autre identifiant.`
//         return generateServerErrorCode(res,400,"L'id n'existe pas",message);
//         }
//         myDataSource.getRepository(CollectionProduit).softRemove(produit)
//         .then(_ => {
//             const message = `Le produit avec l'identifiant n°${produit.id} a bien été supprimé.`;
//             return success(res,200, produit,message);
//         })
//     })
//     .catch(error => {
//         const message = `Le produit n'a pas pu être supprimé. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

export const updateCollection = async (req: Request, res: Response) => {
    const collection = await myDataSource.getRepository(Collection).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            products:true,
        },
    }
    )
    if (!collection) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette collection  existe déjà')
    }
    myDataSource.getRepository(Collection).merge(collection,req.body);
    const errors = await validate(collection);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Collection).save(collection).then(collection => {
        const message = `La collection ${collection.id} a bien été modifiée.`
        return success(res,200,collection,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette collection existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette collection existe déjà')
        }
        const message = `La collection n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteCollection = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Collection', parseInt(req.params.id));
    await myDataSource.getRepository(Collection)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            products:true,
        }
        })
    .then(collection => {        
        if(collection === null) {
          const message = `La collection demandée n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette collection est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette collection est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Collection).softRemove(collection)
            .then(_ => {
                const message = `La collection avec l'identifiant n°${collection.id} a bien été supprimée.`;
                return success(res,200, collection,message);
            })
        }
    }).catch(error => {
        const message = `La collection n'a pas pu être supprimée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
