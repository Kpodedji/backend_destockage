import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Categorie } from "../entity/Categorie";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
import { Contrat } from "../../gestiondescontrats/entity/Contrat";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";

// export const createCategorie = async (req: Request, res: Response) => {
//     if(req["files"]){
//         for(let i in req["files"]){
//             req.body[i] = req["files"][i][0].originalname;
//          }
//     }
//     const categorie = myDataSource.getRepository(Categorie).create(req.body);
//     const errors = await validate(categorie)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     await myDataSource.getRepository(Categorie).save(categorie)
//     .then(categorie => {
//         const message = `La categorie a bien été créé.`
//         return success(res,201, categorie,message);
//     })
//     .catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette categorie existe déjà.')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette categorie existe déjà.')
//         }
//         const message = `La categorie n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// }

export const createCategorie = async (req: Request, res: Response) => {
    if(req["files"]){
        for(let i in req["files"]){
            req.body[i] = req["files"][i][0].originalname;
         }
    }
    console.log('Req body', req.body)
    const categorie = myDataSource.getRepository(Categorie).create(req.body);
    const errors = await validate(categorie)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Categorie).save(categorie)
    .then(categorie=> {
        const message = `La catégorie ${req.body.name} a bien été créée.`
        return success(res,201, categorie,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette catégorie existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette catégorie existe déjà');
        }
        const message = `La catégorie n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })
}

// export const getAllCategorie = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Categorie).find({
//         relations:{
//             produits:true,
//             categories:true,
//             categorie:true,
//             modelecategories:{
//                 modele:true,
//             },
//             poidscategories:{
//                 poids:true,
//             },
//             taillecategories:{
//                 taille:true,
//             },
//             marquecategories:{
//                 marque:true,
//             },
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des categories a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des categories n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllCategorie = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Categorie);
    let reque = await myDataSource.getRepository(Categorie)
    .createQueryBuilder('categorie')
    //.leftJoinAndSelect('categorie.products', 'products')
    //.leftJoinAndSelect('categorie.categories', 'categories')
    .leftJoinAndSelect('categorie.categorie', 'categoriee')
    // .leftJoinAndSelect('categorie.modelecategories', 'modelecategories')
    // .leftJoinAndSelect('modelecategories.modele', 'modele')
    // .leftJoinAndSelect('categorie.poidscategories', 'poidscategories')
    // .leftJoinAndSelect('poidscategories.poids', 'poids')
    // .leftJoinAndSelect('categorie.taillecategories', 'taillecategories')
    // .leftJoinAndSelect('taillecategories.taille', 'taille')
    // .leftJoinAndSelect('categorie.marquecategories', 'marquecategories')
    // .leftJoinAndSelect('marquecategories.marque', 'marque')
    .where("categorie.deletedAt IS NULL");
    // if (searchQueries.length > 0) {
    //     reque.andWhere(new Brackets(qb => {
    //         qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
    //     }));
    // }
    if(searchTerm && searchTerm != ""){
        reque.andWhere("(categorie.name LIKE :keyword OR categorie.description LIKE :keyword OR categorie.name LIKE :keyword )", { keyword: `%${searchTerm}%` })
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des catégories a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des catégories n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getAllCategories = async (req: Request, res: Response) => {
    const yes =  await myDataSource.getRepository(Categorie).find();
    console.log('dataAAAAAAAAAAAAAA', yes);
    await myDataSource.getRepository(Categorie).find()
    .then((data) => {
        const message = 'La liste des catégories a bien été récupéré.';
        
        return success(res,200,data, message);
    }).catch(error => {
        const message = `La liste des catégories n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getMarchandCategories = async (req: Request, res: Response) => {
    try {
        const userId = parseInt(req.params.userId, 10);

        if (isNaN(userId)) {
            const message = `L'ID de l'utilisateur n'est pas valide.`;
            return generateServerErrorCode(res, 400, null, message);
        }

        const user = await myDataSource.getRepository(User).findOne({
            where: { id: userId },
            relations: ['marchand']
        });

        if (!user || !user.marchand) {
            const message = `Le marchand pour cet utilisateur n'a pas été trouvé.`;
            return generateServerErrorCode(res, 404, null, message);
        }

        const marchandId = user.marchand.id;

        const marchand = await myDataSource.getRepository(Marchand).findOne({
            where: { id: marchandId },
            relations: ['contrats', 'contrats.categories']
        });

        if (!marchand) {
            const message = `Le marchand n'a pas été trouvé.`;
            return generateServerErrorCode(res, 404, null, message);
        }

        const categories = marchand.contrats.flatMap(contrat => contrat.categories);

        const message = 'La liste des catégories a bien été récupérée.';
        return success(res, 200, categories, message);
    } catch (error) {
        const message = `La liste des catégories n'a pas pu être récupérée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const getTopCategories = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Categorie).find(
    { 
        where:{
            is_top: true
        }
    }
    )
    .then((data) => {
        const message = 'La liste des top catégories a bien été récupérée.';
        return success(res,200,data, message);
    }).catch(error => {
        const message = `La liste des catégories n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getCategorie = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Categorie).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            products:{
            thumbnail:true,
            categories: true,
            brands: true,
            model: true,
            couleur: true,
            taille: true,
            collections: true,
            marchand: true,
            images:true,
            },
            categories:true,
            categorie:true,
            modelecategories:{
                modele:true,
            },
            poidscategories:{
                poids:true,
            },
            taillecategories:{
                taille:true,
            },
            marquecategories:{
                marque:true,
            },
            
    },
    })
    .then(categorie => {
        if(categorie === null) {
          const message = `La categorie demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La categorie a bien été trouvé.`
        return success(res,200, categorie,message);
    })
    .catch(error => {
        const message = `La categorie n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

// export const getParentCategories = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Categorie).find(
//     { 
//         where:{
//             categorie: null
//         },
//         relations: ['categorie', 'categories']
//     }
//     )
//     .then((data) => {
//         const message = 'La liste des catégories a bien été récupérée.';
//         return success(res,200,data, message);
//     }).catch(error => {
//         const message = `La liste des catégories n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getParentCategories = async (req: Request, res: Response) => {
    try {
        const categories = await myDataSource.getRepository(Categorie).find({
            where: { categorie: null, is_top: true },
            relations: ['categories']
        });

        const message = 'La liste des catégories a bien été récupérée.';
        return success(res, 200, categories, message);
    } catch (error) {
        const message = `La liste des catégories n'a pas pu être récupérée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

// export const updateCategorie = async (req: Request, res: Response) => {
//     const categorie = await myDataSource.getRepository(Categorie).findOne(
//        { 
//         where: {
//             id: parseInt(req.params.id),
//         }
//     }
//     )
//     if (!categorie) {
//         return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette categorie existe déjà')
//     }
//     myDataSource.getRepository(Categorie).merge(categorie,req.body);
//     const errors = await validate(categorie);
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     await myDataSource.getRepository(Categorie).save(categorie).then(Categorie => {
//         const message = `La categorie ${categorie.id} a bien été modifié.`
//         return success(res,200, Categorie,message);
//     }).catch(error => {
//         if(error instanceof ValidationError) {
//             return generateServerErrorCode(res,400,error,'Cette categorie existe déjà')
//         }
//         if(error.code == "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res,400,error,'Cette categorie existe déjà')
//         }
//         const message = `La categorie n'a pas pu être ajouté. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//         // res.status(500).json({ message, data: error }) 
//     })
// }

export const updateCategorie = async (req: Request, res: Response) => {
    try {

        const categorie = await myDataSource.getRepository(Categorie).findOne({
            where: {
                id: parseInt(req.params.id),
            },
        });

        if (!categorie) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Cette categorie existe déjà');
        }

        if(req["files"]){
                    for(let i in req["files"]){
                        console.log("IIIIIIII",req["files"][i]);
                        req.body[i] = req["files"][i][0].originalname;
                    }
                }
        console.log('req.body1', req.body)
        console.log('categorie1', categorie)

        myDataSource.getRepository(Categorie).merge(categorie, req.body);
        console.log('categorie bef', categorie)
        console.log('req.body', req.body)

        const errors = await validate(categorie);
        if (errors.length > 0) {
            const message = validateMessage(errors);
            return generateServerErrorCode(res, 400, errors, message);
        }

        await myDataSource.getRepository(Categorie).update(categorie.id, categorie);
        console.log('categorie aft', categorie)

        const successMessage = `La catégorie ${categorie.id} a bien été modifié.`;
        return success(res, 200, categorie, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `La catégorie n'a pas pu être modifié. Réessayez dans quelques instants.`);
    }
}

export const deleteCategorie = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('MarqueCategorie', parseInt(req.params.id));
    await myDataSource.getRepository(Categorie)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            products:true,
            categories:true,
            categorie:true,
            //tailles:true,
            //models:true,
            marquecategories:{
                marque:true,
            },
            modelecategories:{
                modele:true,
            },
            poidscategories:{
                poids:true,
            },
            taillecategories:{
                taille:true,
            },
        }
        })
    .then(categorie => {        
        if(categorie === null) {
          const message = `La categorie demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette categorie est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette categorie est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Categorie).softRemove(categorie)
            .then(_ => {
                const message = `La categorie avec l'identifiant n°${categorie.id} a bien été supprimé.`;
                return success(res,200, categorie,message);
            })
        }
    }).catch(error => {
        const message = `La categorie n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const switchTop = async (req: Request, res: Response) => {
    try {
        const categorieId = parseInt(req.params.id);
        const categorieForTop = await myDataSource.getRepository(Categorie).findOneBy({ id: categorieId });

        if (!categorieForTop) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Cette catégorie nexiste pas');
        }

        categorieForTop.is_top = !categorieForTop.is_top;
        await myDataSource.getRepository(Categorie).save(categorieForTop);

        const statusMessage = categorieForTop.is_top ? 'mis en top' : 'retirer du top';
        const successMessage = `La catégorie a bien été ${statusMessage}.`;
        return success(res, 200, categorieForTop, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `La catégorie n'a pas pu être mis à jour. Réessayez dans quelques instants.`);
    }
}
