import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
//import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Contrat } from "../entity/Contrat";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";
import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
import { Role } from "../../gestiondesutilisateurs/entity/role.entity";
import { genereMotDePasse } from "../../function.ts/function";
import { sendSMS } from "../../function.ts/envoieSMS";
import { sendEmail } from "../../function.ts/envoieMail";

export const createContrat = async (req: Request, res: Response) => {
    const codeMa = req.body.codeMarchand
    try {
        const {
            nom,
            prenom,
            codeMarchand,
            typeMarchand,
            raisonSocial,
            rccm,
            ifu,
            telephone,
            email,
            adresseResidence,
            adresseBoutique,
            secteurActivite,
            tauxEconomique,
            infosSupplementaire,
            userMax,
            produitMax,
            categories
        } = req.body;

        if (req["files"]) {
            for (let i in req["files"]) {
                req.body["urlImage"] = req["files"][i][0].originalname;
            }
        }

        console.log('Données envoyées', req.body);

        if (!tauxEconomique || !email) {
            return generateServerErrorCode(res, 400, '', 'Tous les champs obligatoires ne sont pas renseignés');
        }

        const userExiste = await myDataSource.getRepository(User).findOne({ where: { email } });

        if (userExiste) {
            return generateServerErrorCode(res, 400, '', 'Vous avez déjà un compte');
        }

        

        // const hashedPassword = '12345678';
        const hashedPassword = codeMa;
        let uniqueCodeMarchand = codeMarchand;
        const marchandRepository = myDataSource.getRepository(Marchand);
        let marchandExiste = await marchandRepository.findOne({ where: { codeMarchand: uniqueCodeMarchand } });
        while (marchandExiste) {
            uniqueCodeMarchand += Math.random().toString(36).substring(2, 4);
            marchandExiste = await marchandRepository.findOne({ where: { codeMarchand: uniqueCodeMarchand } });
        }

        await myDataSource.manager.transaction(async (transactionalEntityManager) => {

            const marchand = transactionalEntityManager.getRepository(Marchand).create({
                nom,
                prenom,
                codeMarchand: uniqueCodeMarchand,
                typeMarchand,
                raisonSocial,
                rccm,
                ifu,
                telephone,
                adresseResidence,
                adresseBoutique,
                secteurActivite,
                email,
            });

            const savedMarchand = await transactionalEntityManager.getRepository(Marchand).save(marchand);
            console.log('Marchand sauvegardé:', savedMarchand);

            const role = await transactionalEntityManager.getRepository(Role).findOne({ where: { id: 3 } });

            if (!role) {
                throw new Error('Le rôle avec l\'id 3 n\'a pas été trouvé.');
            }

            const user = transactionalEntityManager.getRepository(User).create({
                nomComplet: nom ? `${nom} ${prenom}` : raisonSocial,
                email,
                telephone,
                codeMarchand: uniqueCodeMarchand,
                password: hashedPassword,
                estMarchand: true,
                role: role,
                marchand: savedMarchand
            });

            const savedUser = await transactionalEntityManager.getRepository(User).save(user);

            const contrat = transactionalEntityManager.getRepository(Contrat).create({
                tauxEconomique,
                urlImage:req.body.urlImage,
                infosSupplementaire,
                userMax,
                produitMax,
                marchand: savedMarchand,
            });

            const savedContrat = await transactionalEntityManager.getRepository(Contrat).save(contrat);
            console.log('Contrat sauvegardé:', savedContrat);

            if (categories && Array.isArray(categories) && categories.length > 0) {
                const insertContratCategoriesQuery = `
                    INSERT INTO contrat_categories (contratId, categorieId)
                    VALUES ${categories.map((categorieId: number) => `(${savedContrat.id}, ${categorieId})`).join(',')};
                `;
                await transactionalEntityManager.query(insertContratCategoriesQuery);
            }
            // console.log('User sauvegardé:', savedUser);
            // console.log('Champ marchand:', savedUser.estMarchand);
            // savedUser.marchand = savedMarchand; 
            // await transactionalEntityManager.getRepository(User).save(savedUser);
            // console.log('User mis à jour avec clientId:', savedUser);

            // savedContrat.marchand = savedMarchand; 
            // await transactionalEntityManager.getRepository(Contrat).save(savedContrat);
            // console.log('Contrat mis à jour avec marchandId:', savedContrat);

            return { user: savedUser, marchand: savedMarchand, contrat: savedContrat };
        }).then(async (result) => {
            console.log("Marchand ===> ", result)
            const element = result.user;
            if (element.telephone && element.telephone != "") {
                await sendSMS(element.telephone, `Veuillez cher marchand recevoir votre compte enregistré. Vos identifiants sont : Pseudo = ${element.email} ; Mot de passe : ${codeMa} `);
            }
            console.log("elementelementelement ===> ",element)
            const subject = 'VOTRE CODE MARCHAND';
            if (element.email && element.email != "") {
                console.log("ZZZZZ on est bien dans le IF === On poursuit");
                await sendEmail(subject, element.email, codeMa);
            }

            return success(res, 201, result, "Le contrat du marchand a été créé avec succès");
        }).catch(error => {
            console.error('Erreur lors de la transaction:', error);
            if (error instanceof ValidationError) {
                return generateServerErrorCode(res, 400, error, error);
            }
            return generateServerErrorCode(res, 500, '', "Le contrat, le marchand et l'utilisateur n'ont pas été créé. Réessayez dans quelques instants.");
        });
    } catch (error) {
        console.error('Erreur hors transaction:', error);
        return generateServerErrorCode(res, 500, '', "Une erreur s'est produite, revoyez les informations et réessayez dans quelques instants.");
    }
};

// export const RegisterMarchand = async (req: Request, res: Response) => {
//     try {
//         const { 
//             nom,
//             prenom,
//             typeMarchand, 
//             raisonSocial, 
//             rccm, 
//             ifu, 
//             telephone, 
//             email, 
//             adresseResidence, 
//             adresseBoutique, 
//             secteurActivite,
//             tauxEconomique,
//             infosSupplementaire,
//             categories
//          } = req.body;
//         console.log('Données envoyées', req.body);

//         if (!tauxEconomique || !email) {
//             return generateServerErrorCode(res, 400, '', 'Tous les champs obligatoires ne sont pas renseignés');
//         }

//         const marchandExiste = await myDataSource.getRepository(User).findOne({
//             where: { email: email }
//         });

//         if (marchandExiste) {
//             return generateServerErrorCode(res, 400, '', 'Vous avez déjà un compte');
//         }

//         const hashedPassword = password;

//         await myDataSource.manager.transaction(async (transactionalEntityManager) => {
//             const contrat = transactionalEntityManager.getRepository(Contrat).create({
//                 tauxEconomique,
//                 infosSupplementaire, 
//             });
//             var savedContrat: any = null;
//             console.log('Contrat à sauvegarder:', contrat);
//             savedContrat = await transactionalEntityManager.getRepository(Contrat).save(contrat);
//             console.log('Contrat sauvegardé:', contrat);

//             if (req.body.categories && Array.isArray(req.body.categories) && req.body.categories.length > 0) {
//                 const insertContratCategoriesQuery = `
//                     INSERT INTO contrat_categories (contratId, categorieId)
//                     VALUES ${req.body.categories.map((categorieId: number) => `(${savedContrat.id}, ${categorieId})`).join(',')};
//                 `;
//                 await myDataSource.query(insertContratCategoriesQuery);
//             }

//             const user = transactionalEntityManager.getRepository(User).create({
//                 nomComplet: nom + " " + prenom + " - " + raisonSocial,
//                 email, 
//                 password: hashedPassword
//             });

//             console.log('User à sauvegarder:', user);
//             await transactionalEntityManager.getRepository(User).save(user);
//             console.log('User sauvegardé:', user);

//             const marchand = transactionalEntityManager.getRepository(Marchand).create({
//                 nom,
//                 prenom,
//                 typeMarchand, 
//                 raisonSocial, 
//                 rccm, 
//                 ifu, 
//                 telephone, 
//                 adresseResidence, 
//                 adresseBoutique, 
//                 secteurActivite,
//                 email,
//                 user: user,
//                 contrat: contrat
//             });

//             console.log('Marchand à sauvegarder:', marchand);
//             await transactionalEntityManager.getRepository(Marchand).save(marchand);
//             console.log('Marchand sauvegardé:', marchand);

//             user.marchand = marchand;
//             await transactionalEntityManager.getRepository(User).save(user);
//             console.log('User mis à jour avec clientId:', user);

//             contrat.marchand = marchand;
//             await transactionalEntityManager.getRepository(Contrat).save(contrat);
//             console.log('Contrat mis à jour avec marchandId:', contrat);

//             return { user, marchand, contrat };
//         }).then(result => {
//             return success(res, 201, result, "Le compte a été créé avec succès");
//         }).catch(error => {
//             console.error('Erreur lors de la transaction:', error);
//             if (error instanceof ValidationError) {
//                 return generateServerErrorCode(res, 400, error, error);
//             }
//             return generateServerErrorCode(res, 500, '', "Le compte n'a pas été créé. Réessayez dans quelques instants.");
//         });
//     } catch (error) {
//         console.error('Erreur hors transaction:', error);
//         return generateServerErrorCode(res, 500, '', "Le compte n'a pas été créé. Réessayez dans quelques instants.");
//     }
// };


// export const createContrat = async (req: Request, res: Response) => {
//     const contrat = myDataSource.getRepository(Contrat).create(req.body);

//     const errors = await validate(contrat);
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res, 400, errors, message);
//     }

//     try {
//         var savedContrat: any = null;
//         savedContrat = await myDataSource.getRepository(Contrat).save(contrat);

//         if (req.body.categories && Array.isArray(req.body.categories) && req.body.categories.length > 0) {
//             const insertContratCategoriesQuery = `
//                 INSERT INTO contrat_categories (contratId, categorieId)
//                 VALUES ${req.body.categories.map((categorieId: number) => `(${savedContrat.id}, ${categorieId})`).join(',')};
//             `;
//             await myDataSource.query(insertContratCategoriesQuery);
//         }

//         const message = `Le contrat ${req.body.name} a bien été créé.`;
//         return success(res, 201, savedContrat, message);

//     } catch (error) {
//         if (error instanceof ValidationError) {
//             return generateServerErrorCode(res, 400, error, 'Cette catégorie existe déjà');
//         }
//         if (error.code === "ER_DUP_ENTRY") {
//             return generateServerErrorCode(res, 400, error, 'Cette catégorie existe déjà');
//         }
//         const message = `Le contrat n'a pas pu être ajouté. Réessayez dans quelques instants.`;
//         return generateServerErrorCode(res, 500, error, message);
//     }
// }


// export const getAllContrat = async (req: Request, res: Response) => {

//     await myDataSource.getRepository(Contrat).find({
//         order: {
//             id: "DESC",
//         },
//     })
//     .then(contrats => {
//        const message = "Récuperation de la catégorie effectuée avec succès";
//         return success(res,200,contrats, message);
//     }).catch(error => {
//         const message = `La liste des catégorie d'abonné n'a pas pu être récupérée. Réessayez dans quelques instants.`;
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllContrat = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Contrat);
    let reque = await myDataSource.getRepository(Contrat)
        .createQueryBuilder('contrat')
        .leftJoinAndSelect("contrat.categories", "categories")
        .leftJoinAndSelect("contrat.marchand", "marchand")
        .where("contrat.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.orderBy({ "contrat.id": "DESC" });
    reque.skip(startIndex)
        .take(limit)
        .getManyAndCount()
        .then(([data, totalElements]) => {
            const message = 'La liste des contrats a bien été récupéré.';
            const totalPages = Math.ceil(totalElements / limit);
            return success(res, 200, { data, totalPages, totalElements, limit }, message);
        }).catch(error => {
            const message = `La liste des contrats n'a pas pu être récupéré. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const getContrat = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Contrat).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            marchand: true,
            categories: true
        },
    })
        .then(contrat => {
            if (contrat === null) {
                const message = `Le contrat demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
            }
            const message = `Le contrat a bien été trouvé.`
            return success(res, 200, contrat, message);
        })
        .catch(error => {
            const message = `Le contrat n'a pas pu être récupéré. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const updateContrat = async (req: Request, res: Response) => {
    const contrat = await myDataSource.getRepository(Contrat).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            },
            // relations: {
            //     contrats:true,
            //     secteurActivite:true
            // },
        }
    )
    if (!contrat) {
        return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce contrat  existe déjà')
    }
    myDataSource.getRepository(Contrat).merge(contrat, req.body);
    const errors = await validate(contrat);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res, 400, errors, message)
    }
    await myDataSource.getRepository(Contrat).save(contrat).then(contrat => {
        const message = `Le contrat ${contrat.id} a bien été modifié.`
        return success(res, 200, contrat, message);
    }).catch(error => {
        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Ce contrat  existe déjà')
        }
        if (error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Ce contrat  existe déjà')
        }
        const message = `Le contrat n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res, 500, error, message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteContrat = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Contrat', parseInt(req.params.id));
    await myDataSource.getRepository(Contrat)
        .findOne({
            where: {
                id: parseInt(req.params.id)
            },
            relations: {
                marchand: true,
                categories: true
            }
        })
        .then(contrat => {
            if (contrat === null) {
                const message = `Le contrat demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
            }

            if (resultat) {
                const message = `Ce contrat est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
                return generateServerErrorCode(res, 400, "Ce contrat est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.", message);
            } else {
                myDataSource.getRepository(Contrat).softRemove(contrat)
                    .then(_ => {
                        const message = `Le contrat avec l'identifiant n°${contrat.id} a bien été supprimé.`;
                        return success(res, 200, contrat, message);
                    })
            }
        }).catch(error => {
            const message = `Le contrat n'a pas pu être supprimé. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}

export const getCategoriesNotIn = async (req: Request, res: Response) => {
    try {
        const contratId = req.params.contratId;

        const contratCategories = await myDataSource
            .query(`
                SELECT c.id, c.name
                FROM categorie c
                LEFT JOIN contrat_categories pc ON c.id = pc.categorieId
                WHERE pc.contratId = ?
            `, [contratId]);

        const toutesLesCategories = await myDataSource
            .query(`
                SELECT *
                FROM categorie
            `);

        const categoriesNonAssociees = toutesLesCategories.filter(cat =>
            !contratCategories.some((pc: any) => pc.id === cat.id)
        );

        const message = 'Les catégories non attribuées ont été récupérées avec succès.';
        return res.status(200).json({
            success: true,
            data: categoriesNonAssociees,
            message: message,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des catégories non attribuées :', error);
        const message = `Les catégories non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return res.status(500).json({
            success: false,
            message: message,
        });
    }
};

export const createContratCategorie = async (req: Request, res: Response) => {
    const { contratId, categories } = req.body;

    if (!categories || !Array.isArray(categories) || categories.length === 0) {
        return generateServerErrorCode(res, 400, "Aucune liste de catégorie fournie", "Aucune liste de catégorie");
    }

    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const insertContratCategoriesQuery = `
                INSERT INTO contrat_categories (contratId, categorieId)
                VALUES ${categories.map((categorieId: number) => `(${contratId}, ${categorieId})`).join(',')};
            `;
            await transactionalEntityManager.query(insertContratCategoriesQuery);
        });

        const message = `Les catégories du contrat ont été mises à jour avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produit lors de la sauvegarde des catégories de contrat :', error);

        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Une erreur de validation est survenue');
        }
        if (error.code === "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'La relation contrat-categorie existe déjà');
        }

        const message = `Les catégories du contrat n'ont pas pu être mises à jour. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const deleteContratCategorie = async (req: Request, res: Response) => {
    const { contratId, categorieId } = req.params;

    console.log(`Suppression de la relation contratId: ${contratId}, categorieId: ${categorieId}`);

    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const deleteContratCategoryQuery = `
                DELETE FROM contrat_categories
                WHERE contratId = ? AND categorieId = ?;
            `;
            await transactionalEntityManager.query(deleteContratCategoryQuery, [contratId, categorieId]);
        });

        const message = `La catégorie du contrat a été supprimée avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur  lors de la suppression de la catégorie du contrat :', error);

        const message = `La catégorie du contrat n'a pas pu être supprimée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};


/*export const getContrat = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Contrat).findOneBy({id: parseInt(req.params.id)})
    .then(contrat => {
        if(contrat === null) {
          const message = `Le contrat demandée n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le contrat a bien été trouvée.`
        return success(res,200, contrat,message);
    })
    .catch(error => {
        const message = `Le contrat n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const updateContrat = async (req: Request, res: Response) => {
    const contrat = await myDataSource.getRepository(Contrat).findOneBy({id: parseInt(req.params.id),})
    if (!contrat) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette catégorie existe déjà')
    }
    myDataSource.getRepository(Contrat).merge(contrat,req.body);
    const errors = await validate(contrat)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Contrat).save(contrat).then(contrat => {
        const message = `Le contrat ${req.body.nom} a bien été modifiée.`
        return success(res,200, contrat,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette catégorie existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette catégorie existe déjà')
        }
        const message = `Le contrat n'a pas pu être ajoutée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}
  
export const deleteContrat = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Contrat', parseInt(req.params.id));
    await myDataSource.getRepository(Contrat).findOneBy({id: parseInt(req.params.id)}).then(contrat => {        
        if(contrat === null) {
          const message = `Le contrat demandée n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
        if(resultat){
            const message = `Ce contrat d'abonné est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette contrat d'abonné est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Contrat).softRemove(contrat)
            .then(_ => {
                const message = `Le contrat ${contrat.id}  a bien été supprimée.`;
                return success(res,200, contrat,message);
            })
        }
    }).catch(error => {
        const message = `Le contrat n'a pas pu être supprimée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}*/
