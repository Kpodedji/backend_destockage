import { Request, Response } from "express";
import { User } from '../entity/user.entity';
import bcryptjs = require('bcryptjs');
import { myDataSource } from '../../../configs/data-source';
import { generateServerErrorCode, success, validateMessage } from '../../../configs/response';
import { ValidationError, validate } from 'class-validator';
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Contrat } from "../../gestiondescontrats/entity/Contrat";
import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
import { Commune } from "../../gestiondeszones/entity/Communes";
import { convertStringToBoolean } from "../../function.ts/function";

export const createUser = async (req: Request, res: Response) => {
    const userRepository = myDataSource.getRepository(User);
    const contratRepository = myDataSource.getRepository(Contrat);

    const { userId, estMarchand, telephone, communes, nomComplet } = req.body;
    console.log('Req body', req.body)
    // convertStringToBoolean(req.body, 'estMarchand');

    req.body.telephone = telephone.replace(/\s/g, '');
    const boolMarchand= estMarchand === "true";
    const notboolMarchand= estMarchand === "false";

    if (!estMarchand) {
        try {
            console.log('Pas marchand')
            // var user: any = null;
            let user : any = userRepository.create(req.body);
            const errors = await validate(user);

            if (errors.length > 0) {
                const message = validateMessage(errors);
                return generateServerErrorCode(res, 400, errors, message);
            }

            user = await userRepository.save(user);
            if (communes && Array.isArray(communes) && communes.length > 0) {
                const insertCommunesLvreurQuery = `
                    INSERT INTO zone_couverture (userId, communeId)
                    VALUES ${communes.map((communeId: number) => `(${user.id}, ${communeId})`).join(', ')};
                `;
                await myDataSource.query(insertCommunesLvreurQuery);
            }

            const message = `L'utilisateur ${nomComplet} a bien été créé.`;
            return success(res, 201, user, message);

        } catch (error) {
            if (error instanceof ValidationError) {
                return generateServerErrorCode(res, 400, error, 'Cet utilisateur existe déjà.');
            }
            if (error.code === "ER_DUP_ENTRY") {
                return generateServerErrorCode(res, 400, error, 'Cet utilisateur existe déjà.');
            }
            const message = `L'utilisateur n'a pas pu être ajouté. Réessayez dans quelques instants.`;
            return generateServerErrorCode(res, 500, error, message);
        }
    } else {
        try {
            const userConnecte = await userRepository.findOne({ 
                where: { id: userId }, 
                relations: ["marchand"] 
            });

            if (!userConnecte) {
                return res.status(404).json({ message: "Utilisateur non trouvé." });
            }

            if (!userConnecte.estMarchand) {
                return res.status(403).json({ message: "Cet utilisateur n'est pas un marchand." });
            }

            const marchandId = userConnecte.marchand.id;
            const contrat = await contratRepository.findOne({ 
                where: { marchand: { id: marchandId } } 
            });

            if (!contrat) {
                return res.status(404).json({ message: "Contrat non trouvé pour ce marchand." });
            }

            const userMax = contrat.userMax;
            const userCount = await userRepository.count({ 
                where: { user: { id: userId } } 
            });

            if (userCount >= userMax) {
                return res.status(400).json({ 
                    message: `Le nombre maximal d'utilisateurs (${userMax}) a été atteint.` 
                });
            }

            console.log('New user', req.body)

            const newUser = userRepository.create({
                ...req.body,
                marchand: userConnecte.marchand,
                user: userConnecte,
                codeMarchand: userConnecte.marchand.codeMarchand 
            });

            console.log('New user', newUser)
            await userRepository.save(newUser);
            const message = `L'utilisateur ${req.body.nomComplet} a bien été créé.`;
            return success(res, 201, newUser, message);
            // return res.status(201).json({ 
            //     message: "Utilisateur créé avec succès.", 
            //     user: newUser 
            // });

        } catch (error) {
            return res.status(500).json({ 
                message: "Erreur lors de la création de l'utilisateur.", 
                error: error.message 
            });
        }
    }
};

export const maxUser = async (req: Request, res: Response) => {
    const userRepository = myDataSource.getRepository(User);
    const contratRepository = myDataSource.getRepository(Contrat);
    const userId = req.headers['userid'];

    try {
        const userConnecte = await userRepository.findOne({ 
            where: { id: parseInt(userId as string) }, 
            relations: ["marchand"] 
        });
        
        const marchandId = userConnecte.marchand.id;
        const contrat = await contratRepository.findOne({ 
            where: { marchand: { id: marchandId } } 
        });
    
        if (!contrat) {
            return res.status(404).json({ message: "Contrat non trouvé pour ce marchand." });
        }
    
        const userMax = contrat.userMax;
        const userCount = await userRepository.count({ 
            where: { marchand: { id: marchandId } } 
        });
    
        const message = ""
        return success(res, 201, {userCount,userMax}, message);
    } catch (error) {
        return res.status(500).json({ 
            message: "Erreur lors de la récupération du nombre maximum d'utilisateurs.", 
            error: error.message 
        });
    }
    
};

export const getAllUsers = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, User);
    const userId = req.headers['userid'];

    if (!userId) {
        return res.status(400).json({ message: "ID de l'utilisateur connecté non fourni." });
    }

    try {
        const userRepository = myDataSource.getRepository(User);
        const userConnecte = await userRepository.findOne({
            where: { id: Number(userId) },
            relations: ["marchand"]
        });

        if (!userConnecte) {
            return res.status(404).json({ message: "Utilisateur non trouvé." });
        }

        let reque = userRepository
            .createQueryBuilder('user')
            .leftJoinAndSelect("user.role", "Role")
            .leftJoinAndSelect('user.marchand', 'Marchand')
            .where("user.deletedAt IS NULL");

        if (userConnecte.estMarchand) {
            reque.andWhere("user.marchandId = :marchandId", { marchandId: userConnecte.marchand.id });
        }

        if (searchQueries.length > 0) {
            reque.andWhere(new Brackets(qb => {
                qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
            }));
        }

        const [data, totalElements] = await reque.skip(startIndex)
            .take(limit)
            .getManyAndCount();

        const message = 'La liste des utilisateurs a bien été récupérée.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res, 200, { data, totalPages, totalElements, limit }, message);
    } catch (error) {
        const message = `Erreur lors de la récupération de l'utilisateur connecté. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const getUser = async (req: Request, res: Response) => {
  await myDataSource.getRepository(User).findOne({
    where:{
        id: parseInt(req.body.userCreation)
    },
    relations:{
        role: true,
    }
  }).then(user => {
      if(user === null) {
        const message = `L'utilisateur demandé n'existe pas. Réessayez avec un autre identifiant.`
        return generateServerErrorCode(res,400,"L'id n'existe pas",message)
      }

      const {password, ...data} = user;
      const message = "L'utilisateur a bien été trouvé."
      return success(res,200, data,message);
    })
    .catch(error => {
      const message = `L'utilisateur n'a pas pu être récupéré. Réessayez dans quelques instants.`
      return generateServerErrorCode(res,500,error,message)
  })
};

export const updateUser = async (req: Request, res: Response) => {
    console.log(req.body.userCreation,"req.body.userCretaion")
  const { nomComplet,telephone,email,sexe } = req.body;
  var user = await myDataSource.getRepository(User).findOne({
    where:{
        id: parseInt(req.body.userCreation)
    },
  })
  if (!user) {
      return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce rôle existe déjà')
  }
  console.log("USER BODY ===> ", req.body);
  console.log("USER  ===> ", user);
  user = myDataSource.getRepository(User).merge(user,{ nomComplet,telephone,email,sexe });
  const errors = await validate(user)
  if (errors.length > 0) {
      const message = validateMessage(errors);
      return generateServerErrorCode(res,400,errors,message)
  }
  await myDataSource.getRepository(User).save(user)
  .then(user => {
      const message = `L'utilisateur ${req.body.nomComplet} a bien été modifié.`
      return success(res,200, user,message);
  })
  .catch(error => {
      if(error instanceof ValidationError) {
          return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
      }
      if(error.code == "ER_DUP_ENTRY") {
          return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
      }
      const message = `L'utilisateur n'a pas pu être ajouté. Réessayez dans quelques instants.`
      return generateServerErrorCode(res,500,error,message)
      // res.status(500).json({ message, data: error }) 
  })
}


export const getUsers = async (req: Request, res: Response) => {
  await myDataSource.getRepository(User).findOne({
    where:{
        id: parseInt(req.params.id)
    },
    relations:{
       // agence:true,
        role: true,
    }
  }).then(user => {
      if(user === null) {
        const message = `L'utilisateur demandé n'existe pas. Réessayez avec un autre identifiant.`
        return generateServerErrorCode(res,400,"L'id n'existe pas",message)
      }
      const message = "L'utilisateur a bien été trouvé."
      return success(res,200, user,message);
    })
    .catch(error => {
      const message = `L'utilisateur n'a pas pu être récupéré. Réessayez dans quelques instants.`
      return generateServerErrorCode(res,500,error,message)
  })
};

// export const getAllLivreurs = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(User).find({
//         where: {
//             estLivreur: true
//         },
//         relations: {
//             communes: true
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des livreurs a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des livreurs n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllLivreurs = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, User);
    let reque = await myDataSource.getRepository(User)
    .createQueryBuilder('user')
    .leftJoinAndSelect('user.communes', 'communes')
    .leftJoinAndSelect('user.role', 'Role')
    .leftJoinAndSelect('user.marchand', 'Marchand')
    .where("user.deletedAt IS NULL")
    .andWhere("user.estLivreur")
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des livreurs a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des livreurs n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getLivreurByZone = async (req: Request, res: Response) => {
    try {
        const livreur = await myDataSource.getRepository(User)
            .createQueryBuilder("user")
            .leftJoin("user.communes", "communes")
            .leftJoin("communes.users", "users")
            .where("communes.id = :id", { id: req.params.id })
            .getMany();
        
            console.log('Livreur', livreur)

        if (livreur.length === 0) {
            const message = `Aucun livreur trouvé pour cette commune.`;
            return generateServerErrorCode(res, 400, "Aucun résultat trouvé", message);
        }

        const message = `La récupération a réussi.`;
        return success(res, 200, livreur, message);
    } catch (error) {
        const message = `Erreur lors de la récupération des livreurs. Réessayez plus tard.`;
        return generateServerErrorCode(res, 500, error.message, message);
    }
};

export const getZonesNotIn = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;

        const zonesAttribueesQuery = `
            SELECT z.id
            FROM zone_couverture zc
            JOIN commune z ON z.id = zc.communeId
            WHERE zc.userId = ${userId}
        `;
        const zonesAttribuees = await myDataSource.query(zonesAttribueesQuery);
        const zonesAttribueesIds = zonesAttribuees.map((zone: any) => zone.id);

        const toutesLesZonesQuery = `
            SELECT z.id, z.libelle
            FROM commune z
        `;
        const toutesLesZones = await myDataSource.query(toutesLesZonesQuery);
        const toutesLesZonesIds = toutesLesZones.map((zone: any) => zone.id);

        const zonesNonAttribueesIds = toutesLesZonesIds.filter(communeId => !zonesAttribueesIds.includes(communeId));
        const zonesNonAttribuees = toutesLesZones.filter((zone: any) => zonesNonAttribueesIds.includes(zone.id));

        const message = 'Les zones non attribuées ont été récupérées avec succès.';
        return success(res, 200, zonesNonAttribuees, message);
    } catch (error) {
        const message = `Les zones non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const addZonesNotIn = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        const communes = req.body.communes;

        if (communes && Array.isArray(communes) && communes.length > 0) {
            const insertCommunesLvreurQuery = `
                INSERT INTO zone_couverture (userId, communeId)
                VALUES ${communes.map((communeId: number) => `(${userId}, ${communeId})`).join(', ')};
            `;
            await myDataSource.query(insertCommunesLvreurQuery);
        }

        const zonesAttribueesQuery = `
            SELECT z.id, z.libelle
            FROM commune z
            JOIN zone_couverture zc ON zc.communeId = z.id
            WHERE zc.userId = ${userId}
        `;
        const zonesAttribuees = await myDataSource.query(zonesAttribueesQuery);

        const message = 'Les zones ont été attribuées avec succès.';
        return success(res, 200, zonesAttribuees, message);
    } catch (error) {
        const message = `Les zones n'ont pas pu être attribuées.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const deleteZoneLivreur = async (req: Request, res: Response) => {
    const userId = req.params.userId;
    const communeId = req.params.communeId;

    console.log('req', req.headers)
    try {
        const user = await myDataSource.getRepository(User).findOneBy({ id: parseInt(userId as string) });

        if (!user) {
            const message = `L'utilisateur avec l'identifiant n°${userId} n'existe pas. Réessayez avec un autre identifiant.`;
            return generateServerErrorCode(res, 400, "L'utilisateur n'existe pas", message);
        }

        if (communeId) {
            const deleteCommunesLivreurQuery = `
                DELETE FROM zone_couverture 
                WHERE userId = ? AND communeId = ?;
            `;
            await myDataSource.query(deleteCommunesLivreurQuery, [userId, communeId]);

            const message = `La commune avec l'identifiant n°${communeId} a bien été supprimée de la zone de couverture de l'utilisateur n°${userId}.`;
            return success(res, 200, { userId, communeId }, message);
        } else {
            const message = `L'identifiant de la commune est requis.`;
            return generateServerErrorCode(res, 400, "L'identifiant de la commune est requis", message);
        }
    } catch (error) {
        const message = `La zone n'a pas pu être supprimée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const addLivreurCommande = async (req: Request, res: Response) => {
    const livreur = req.body.livreur;
    const commande = req.body.commande;
    if (!livreur) {
        return generateServerErrorCode(res, 400, "Aucun liveur choisis", "Aucun liveur choisis");
    }
    if (!commande) {
        return generateServerErrorCode(res, 400, "Aucune commande choisis", "Aucun liveur choisis");
    }
    console.log('Données reçues depuis le frontend :', req.body);

    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
        if (commande) {
            const insertLivreurCommandeQuery = `
                INSERT INTO commande_livreur (userId, commandeId)
                VALUES (${livreur}, ${commande})
            `;
            await transactionalEntityManager.query(insertLivreurCommandeQuery);
        }
    }).then(livreur => {
        const message = `Le livreur a été associé pour la livraison avec succès`;
        console.log('Réponse envoyée au frontend :', { code: 200, message: message });
        return success(res, 200, livreur, message);
    }).catch(error => {
        console.error('Une erreur s\'est produite lors de la sauvegarde :', error);
        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Ce livreur existe déjà');
        }
        if (error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Ce livreur existe déjà');
        }
        const message = `Le livreur n'a pas pu être ajouté. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    });
};

export const updateUsers = async (req: Request, res: Response) => {
  var user = await myDataSource.getRepository(User).findOne({
    where:{
        id: parseInt(req.params.id)
    },
    // relations:{
    //     role: true,
    // }
  })
  if (!user) {
      return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce rôle existe déjà')
  }
  user = myDataSource.getRepository(User).merge(user,req.body);
  const errors = await validate(user)
  if (errors.length > 0) {
      const message = validateMessage(errors);
      return generateServerErrorCode(res,400,errors,message)
  }
  await myDataSource.getRepository(User).save(user)
  .then(user => {
      const message = `L'utilisateur ${req.body.nomComplet} a bien été modifié.`
      return success(res,200, user,message);
  })
  .catch(error => {
      if(error instanceof ValidationError) {
          return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
      }
      if(error.code == "ER_DUP_ENTRY") {
          return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
      }
      const message = `L'utilisateur n'a pas pu être ajouté. Réessayez dans quelques instants.`
      return generateServerErrorCode(res,500,error,message)
      // res.status(500).json({ message, data: error }) 
  })
}

export const updatePassword = async (req: Request, res: Response) => {
    const { password,newPassword }  =  req.body;
    if (!req.body.password || !req.body.newPassword) {
        return generateServerErrorCode(res,400,'Invalid Credentials',"Tous les champs obligatoires ne sont pas remplis");
    }
    if (password == newPassword) {
        return generateServerErrorCode(res,400,'Invalid Credentials',"Le nouveau mot de passe doit être différent de l'ancien mot de passe");
    }
    const utilisateur = await myDataSource.getRepository(User) //bcryptjs
    .createQueryBuilder("u")
    .where("id = :identifiant", { identifiant: req.body.userCreation })
    .getOne();

    if (!await bcryptjs.compare(password, utilisateur.password)) {
        return generateServerErrorCode(res,400,'Invalid Credentials',"Ancien mot de passe est incorrecte");
    }

    const  userdata = myDataSource.getRepository(User).merge(utilisateur,{password:newPassword});
    const errors = await validate(userdata)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
  
    const  userdat = myDataSource.getRepository(User).merge(utilisateur,{password:await bcryptjs.hash(newPassword, 12)});
    await myDataSource.getRepository(User).save(userdat)
    .then(user => {
            const message = `La modification du mot de passe s'est bien passée.`
            return success(res,200, user,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
        }
        const message = `L'utilisateur n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    });
}


/*export const updatePassword = async (req: Request, res: Response) => {

    const utilisateur = await myDataSource.getRepository(User) //bcryptjs
    .createQueryBuilder("u")
    .where("id = :identifiant", { identifiant: req.params.id })
    .getOne();

    if (!await bcryptjs.compare(req.body.password, utilisateur.password)) {
        return generateServerErrorCode(res,400,'Invalid Credentials',"Ancien mot de passe est incorrecte");
    }
   await myDataSource.getRepository(User) //bcryptjs
  .createQueryBuilder("u")
  .update({password:await bcryptjs.hash(req.body.newPassword, 12)})
  .where("id = :identifiant", { identifiant: req.params.id })
  .execute()  
  .then(user => {
        const message = `La modification du mot de passe s'est bien passée.`
        return success(res,200, user,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
        }
        const message = `L'utilisateur n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    });
}*/

export const ChangerPasswordAdmin = async (req: Request, res: Response) => {
await myDataSource.getRepository(User) 
  .createQueryBuilder("u")
  .update({password:await bcryptjs.hash(req.body.newPassword,12)})
  .where("id = :identifiant", { identifiant: req.params.id })
  .execute()  
  .then(user => {
        const message = `La modification du mot de passe s'est bien passée.`
        return success(res,200, user,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce utilisateur existe déjà')
        }
        const message = `L'utilisateur n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    });
}

export const deleteUser = async (req: Request, res: Response) => {
  const resultat = await checkRelationsOneToMany('User', parseInt(req.params.id));
  await myDataSource.getRepository(User).findOneBy({id: parseInt(req.params.id)}).then(user => {        
      if(user === null) {
        const message = `L'utilisateur demandé n'existe pas. Réessayez avec un autre identifiant.`
        return generateServerErrorCode(res,400,"L'id n'existe pas",message);
      }
      if(resultat){
        const message = `Ce utilisateur est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
        return generateServerErrorCode(res,400,"Ce utilisateur est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
      }else{
        myDataSource.getRepository(User).softRemove(user)
        .then(_ => {
            const message = `L'utilisateur avec l'identifiant n°${user.id} a bien été supprimé.`;
            return success(res,200, user,message);
        })
      }
  })
  .catch(error => {
      const message = `L'utilisateur n'a pas pu être supprimé. Réessayez dans quelques instants.`
      return generateServerErrorCode(res,500,error,message)
  })

  
}

export const switchUser = async (req: Request, res: Response) => {
    try {
        const utilisateurId = parseInt(req.params.id);
        const utilisateurToUpdate = await myDataSource.getRepository(User).findOneBy({ id: utilisateurId });

        if (!utilisateurToUpdate) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Cet utilisateur nexiste pas');
        }

        utilisateurToUpdate.statut = !utilisateurToUpdate.statut;
        await myDataSource.getRepository(User).save(utilisateurToUpdate);

        const statusMessage = utilisateurToUpdate.statut ? 'activé' : 'désactivé';
        const successMessage = `L'utilisateur a bien été ${statusMessage}.`;
        return success(res, 200, utilisateurToUpdate, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `L'utilisateur n'a pas pu être mis à jour. Réessayez dans quelques instants.`);
    }
}


  