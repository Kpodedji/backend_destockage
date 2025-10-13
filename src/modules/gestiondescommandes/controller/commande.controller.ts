import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { Request, Response } from "express";
import {
  ValidationError,
  arrayContains,
  isArray,
  validate,
} from "class-validator";
import { Brackets } from "typeorm";
import { now } from "../../function.ts/function";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Commande } from "../entity/commande";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { SuiviCommande } from "../entity/SuiviCommande";
import { Client } from "../entity/Client";
import { Produit } from "../../gestiondesproduits/entity/Produit";
import { StatutCommande } from "../entity/StatutCommande";
import { ProduitCommande } from "../entity/ProduitCommande";
import { AdresseLivraison } from "../entity/AdresseLivraison";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";
import { mailOrderComplete } from "../../gestiondescontactsSMS/controller/envoieMail";
import { In } from "typeorm";
import { Subject } from "typeorm/persistence/Subject";
import { Pays } from "../../gestiondespays/entity/Pays";

// const stripe = require('stripe')('sk_test_51JDXTeGXfBDkYkwpsHXgqGpFbtay0grpfvyn1DT0sSiJWoY13FkA6VMXFuvdwndGqBjwzLs6HKv6KBxzy7XiTMSG00suPrWRZp');
// const bodyParser = require('body-parser');

export const createCommande = async (req: Request, res: Response) => {
  console.log("/*/*/**/**/**/*/* ICICICI /**/*/*/*/*/*/*/", req.body);
  const {
    form,
    user,
    cartItems,
    refPaiement,
    statutPaiement,
    montantLivraison,
    montantPayer,
    canal,
  } = req.body;
  const coupon = req.body.coupon ? req.body.coupon.total : null;
  let clientdi = null;
  let client = null;

  if (user) {
    client = await myDataSource
      .getRepository(Client)
      .createQueryBuilder("client")
      .leftJoinAndSelect("client.user", "user")
      .where("user.id = :userId", { userId: user.userId })
      .getOne();

    if (client != null) {
      clientdi = client.id;
    }
  }

  const count = await myDataSource
    .getRepository(AdresseLivraison)
    .createQueryBuilder("ad")
    .leftJoinAndSelect("ad.client", "client")
    .where("client.id = :clientId", { clientId: clientdi })
    .getCount();

  let command = null;

  try {
    await myDataSource.manager.transaction(
      async (transactionalEntityManager) => {
        const incr = Date.now();
        var montant = cartItems.reduce(
          (total, produit) => total + produit.price * produit.quantity,
          0
        );
        var montantApre = 0;
        var remise = 0;

        if (coupon != null && coupon.code) {
          if (coupon.type == 1) {
            remise = montant * (coupon.valeur / 100);
          }
          if (coupon.type == 2) {
            remise = coupon.valeur;
          }
        }
        montantApre = montant - remise;
        console.log("COUPON", coupon);
        const commande = new Commande();
        commande.refCommande = "COM" + incr;
        commande.dateCommande = new Date();
        commande.montantTotal = montant;
        commande.remise = remise;
        commande.montantTotalApresRemise = montantApre;
        commande.refPaiement = refPaiement;
        commande.montantLivraison = montantLivraison;
        commande.montantPayer = montantPayer;
        commande.coupon = coupon && coupon.id != "" ? coupon.id : null;
        commande.statutPaiement = statutPaiement;
        commande.canal = canal;
        console.log("n1", form);
        commande.client = form.clientId || clientdi;
        console.log("n2");
        console.log("MA COMMANDE", commande);

        command = await transactionalEntityManager
          .getRepository(Commande)
          .save(commande);
        const com = isArray(command) ? command[0].id : (command as Commande).id;
        var adresse = null;
        var idAdresse = null;
        idAdresse = form.id;
        var paysSelect = null;
        console.log("MON FORMULAIRE", form);
        if (
          typeof form.pays !== "object" &&
          form.pays != null &&
          form.pays != ""
        ) {
          paysSelect = await transactionalEntityManager
            .getRepository(Pays)
            .findOne({ where: { code: form.pays } });
        }
        if (!form.id) {
          adresse = {
            adresse: form.address,
            pays: paysSelect,
            commune: (form.commune && form.commune != null && form.commune != '') ? form.commune : null,
            codePostal: form.postalCode,
            appartement: form.apartment,
            pourPro: !isNaN(form.newsletter) ? form.newsletter : 0,
            ville: form.city,
            email: form.email,
            phone: form.phone,
            description: form.description,
            client: form.clientId ? form.clientId : clientdi,
          };
          idAdresse = transactionalEntityManager
            .getRepository(AdresseLivraison)
            .save(adresse);
          idAdresse = idAdresse.id;
        }
        // query buider update
        if (idAdresse) {
          await transactionalEntityManager
            .getRepository(Commande)
            .createQueryBuilder()
            .update(Commande)
            .set({ adresseLivraison: idAdresse })
            .where("id = :id", { id: com })
            .execute();
        }

        //Chargement des P-C
        const produitCommandes = cartItems.map((produit) => {
          const prod = new ProduitCommande();
          prod.quantite = produit.quantity;
          prod.commande = com;
          prod.prix = produit.price;
          prod.montant = produit.price * produit.quantity;
          prod.produit = produit.id;
          return prod;
        });

        await transactionalEntityManager
          .getRepository(ProduitCommande)
          .save(produitCommandes);

        // enregistrement dans suivi
        const statutCmd = await transactionalEntityManager
          .getRepository(StatutCommande)
          .findOne({ where: { ordre: 1 } });
        const suivi = new SuiviCommande();
        suivi.commande = com;
        suivi.statutcommande = statutCmd;
        suivi.dateSuivi = new Date();
        suivi.observation = "Commande reçue";
        await transactionalEntityManager
          .getRepository(SuiviCommande)
          .save(suivi);
        // fin enregistrement dans suivi

        //Envoie de mail
        if (client != null) {
          console.log("  XXXXXXXXXXXXXXXXXXXXXXXXXX  ");
          console.log("   ENVOIE DE MAIL  ");
          console.log("  XXXXXXXXXXXXXXXXXXXXXXXXXX  ");
          const produitCommandesWithName = await Promise.all(
            cartItems.map(async (produit) => {
              const dp = await myDataSource
                .getRepository(Produit)
                .findOne({ where: { id: produit.id } });
              const prod = new Produit();
              prod.quantite = produit.quantity;
              prod.price = produit.price;
              prod.title = dp.title;
              return prod;
            })
          );
          // console.log("produitsW", produitCommandesWithName);
          console.log("  XXXXXXXXXXXXXXXXXXXXXXXXXX  ");
          console.log("   ENVOIE DE MAIL2  ");
          console.log("  XXXXXXXXXXXXXXXXXXXXXXXXXX  ");
          // initailisation de l'envoie de mail
          console.log("produits", produitCommandes, client);
          const data = {
            client: client.nomComplet,
            subject: "Confirmation de commande",
            email: client.email,
            refPaiement: refPaiement,
            montant: commande.montantTotal,
            refCommande: commande.refCommande,
            items: produitCommandesWithName,
          };
          console.log("  XXXXXXXXXXXXXXXXXXXXXXXXXX  ");
          console.log("   ENVOIE DE MAIL3  ");
          console.log("  XXXXXXXXXXXXXXXXXXXXXXXXXX  ");
          mailOrderComplete(data);
        }
      }
    );

    return success(res, 201, command, "La commande a bien été créée.");
  } catch (error) {
    if (error instanceof ValidationError) {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Cette commande existe déjà."
      );
    }
    if (error.code === "ER_DUP_ENTRY") {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Cette commande existe déjà."
      );
    }
    return generateServerErrorCode(
      res,
      500,
      error,
      "La commande n'a pas pu être ajoutée. Réessayez dans quelques instants."
    );
  }
};

// export const getProductsFromItems = async (req: Request, res: Response) => {
//     try {
//         const itemIds = req.body.items.map((item: { id: number, quantity: number }) => item.id);
//         console.log("itemIds", itemIds);
//         const productRepository = await myDataSource.getRepository(Produit);
//         const products = await productRepository.find({
//             where: {
//               id: In(itemIds)
//             }
//         });
//         // console.log("products", products);
//         return products;
//     } catch (error) {
//         res.status(500).json({ message: 'Erreur lors de la récupération des produits', error });
//     }
// };

// export const createCheckoutSession = async (req: Request, res: Response) => {

//     try {
//         const produits = await getProductsFromItems(req, res);
//         // console.log("la liste des produits", produits );

//         const session = await stripe.checkout.sessions.create({
//           payment_method_types: ['card'],
//           line_items: produits.map((product, index) => ({
//             price_data: {
//               currency: 'usd',
//               product_data: {
//                 name: product.title,
//               },
//               unit_amount: product.price * 100,
//             },
//             quantity: req.body.items[index].quantity,
//           })),
//           mode: 'payment',
//           success_url: `${req.headers.origin}/`,
//           cancel_url: `${req.headers.origin}/`,
//         });

//         // console.log("session", res.json({ id: session.id }));
//         // res.json({ id: session.id });
//         const message = `La session de paiement a bien été créée.`;
//         return success(res,200,{ id: session.id }, message);
//     } catch (error) {
//         // res.status(500).json({ error: error.message });
//         console.log("error session", error, error.message);
//         const message = `mesage d'erreur.`;
//         return generateServerErrorCode(res, 500, error, error.message)
//     }
// }

// export const getAllCommande = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Commande).find({
//         relations:{
//             produitCommandes:true,
//             coupon:true,
//             client: true,
//             moyenPaiement: true,
//             modeLivraison: true
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des commandes   a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des commandes   n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

// export const getAllCommande = async (req: Request, res: Response) => {
//     const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Commande);

//     const userId = req.headers['userid'];

//     console.log("--------------- /*/////////// ---------------------", userId);

//     if (!userId) {
//         return res.status(400).json({ message: "ID de l'utilisateur connecté non fourni." });
//     }

//     const userRepository = myDataSource.getRepository(User);
//     const userConnecte = await userRepository.findOne({
//         where: { id: Number(userId) },
//         relations: ["marchand"]
//     });

//     if (!userConnecte) {
//         return res.status(404).json({ message: "Utilisateur non trouvé." });
//     }

//     let reque = myDataSource.getRepository(Commande)
//         .createQueryBuilder('commande')
//         .leftJoinAndSelect('commande.produitCommandes', 'produitCommandes')
//         .leftJoinAndSelect('commande.coupon', 'coupon')
//         .leftJoinAndSelect('commande.client', 'client')
//         .leftJoinAndSelect('commande.moyenPaiement', 'moyenPaiement')
//         .leftJoinAndSelect('commande.modeLivraison', 'modeLivraison')
//         .leftJoinAndSelect('commande.suivicommandes', 'suivicommandes')
//         .leftJoinAndSelect('suivicommandes.statutcommande', 'statutcommande')
//         .leftJoinAndSelect('commande.users', 'users')
//         .where("commande.deletedAt IS NULL");

//     if (userConnecte.estMarchand) {
//         reque = reque.andWhere(
//             new Brackets(qb => {
//                 qb.where("produitCommandes.produitId IN (SELECT produit.id FROM produit WHERE produit.marchandId = :userId)", { userId });
//             })
//         );
//     }

//     if (searchQueries.length > 0) {
//         reque = reque.andWhere(new Brackets(qb => {
//             qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
//         }));
//     }

//     reque.skip(startIndex)
//         .take(limit)
//         .getManyAndCount()
//         .then(([data, totalElements]) => {
//             const message = 'La liste des commandes a bien été récupérée.';
//             const totalPages = Math.ceil(totalElements / limit);
//             return success(res, 200, { data, totalPages, totalElements, limit }, message);
//         }).catch(error => {
//             const message = `La liste des commandes n'a pas pu être récupérée. Réessayez dans quelques instants.`;
//             return generateServerErrorCode(res, 500, error, message);
//         });
// };

export const getAllCommande = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, startIndex, searchQueries } =
    paginationAndRechercheInit(req, Commande);
  const userId = req.headers["userid"];
  if (!userId) {
    return res
      .status(400)
      .json({ message: "ID de l'utilisateur connecté non fourni." });
  }
  const userRepository = myDataSource.getRepository(User);
  const userConnecte = await userRepository.findOne({
    where: { id: Number(userId) },
    relations: ["marchand"],
  });

  if (!userConnecte) {
    return res.status(404).json({ message: "Utilisateur non trouvé." });
  }

  const marchandId = userConnecte.marchand?.id;

  let reque = myDataSource
    .getRepository(Commande)
    .createQueryBuilder("commande")
    .leftJoinAndSelect("commande.produitCommandes", "produitCommandes")
    .leftJoinAndSelect("commande.coupon", "coupon")
    .leftJoinAndSelect("commande.client", "client")
    .leftJoinAndSelect("commande.moyenPaiement", "moyenPaiement")
    .leftJoinAndSelect("commande.modeLivraison", "modeLivraison")
    .leftJoinAndSelect("commande.suivicommandes", "suivicommandes")
    .leftJoinAndSelect("suivicommandes.statutcommande", "statutcommande")
    .leftJoinAndSelect("commande.users", "users")
    .where("commande.deletedAt IS NULL");

  if (userConnecte.estMarchand && marchandId) {
    reque = reque.andWhere(
      new Brackets((qb) => {
        qb.where(
          "produitCommandes.produitId IN (SELECT produit.id FROM produit WHERE produit.marchandId = :marchandId)",
          { marchandId }
        );
      })
    );
  }
  if (searchTerm && searchTerm != "") {
    reque = reque.andWhere(
      "(commande.refCommande LIKE :keyword OR commande.montantTotal LIKE :keyword OR client.nomComplet LIKE :keyword OR commande.canal LIKE :keyword OR users.nomComplet LIKE :keyword)",
      { keyword: `%${searchTerm}%` }
    );
  }

  if (userConnecte.estLivreur) {
    reque = reque.andWhere(
      "commande.id IN (SELECT cl.commandeId FROM commande_livreur cl WHERE cl.userId = :userId)",
      { userId: Number(userId) }
    );
  }

  reque
    .skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
      const message = "La liste des commandes a bien été récupérée.";
      const totalPages = Math.ceil(totalElements / limit);
      return success(
        res,
        200,
        { data, totalPages, totalElements, limit },
        message
      );
    })
    .catch((error) => {
      const message = `La liste des commandes n'a pas pu être récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const getCommandeByClient = async (req: Request, res: Response) => {
  const clientIdHeader = req.headers["userid"];
  const userId = Number(clientIdHeader);

  try {
    const commandes = await myDataSource
      .getRepository(Commande)
      .createQueryBuilder("commande")
      .innerJoinAndSelect("commande.client", "client")
      .innerJoinAndSelect("client.user", "user")
      .where("user.id = :userId", { userId })
      .getMany();

    const message = "La liste des commandes a bien été récupérée.";
    return success(res, 200, { data: commandes }, message);
  } catch (error) {
    const message = `La liste des commandes n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const getAllCommandeClient = async (req: Request, res: Response) => {
  //const clientIdHeader = req.headers['clientid'];
  const clientIdHeader = req.body.client;
  const userID = Number(clientIdHeader);

  const user = await myDataSource.getRepository(User).findOne({
    where: { id: userID },
    relations: ["client"],
  });
  const clientId = user.client.id;

  if (isNaN(clientId) || clientId <= 0) {
    const message = `Le clientId fourni n'est pas valide.${req.headers}`;
    console.log(req.headers);
    return generateServerErrorCode(res, 400, new Error(message), message);
  }

  try {
    const commandes = await myDataSource.getRepository(Commande).find({
      where: {
        client: {
          id: clientId,
        },
      },
      relations: {
        produitCommandes: {
          produit: {
            thumbnail: true,
          },
        },
        coupon: true,
        client: true,
        moyenPaiement: true,
        modeLivraison: true,
      },
    });

    const message = "La liste des commandes a bien été récupérée.";
    return success(res, 200, { data: commandes }, message);
  } catch (error) {
    const message = `La liste des commandes n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

// export const getCommande = async (req: Request, res: Response) => {
//     const userId = req.headers['userid'];

//     if (!userId) {
//         return res.status(400).json({ message: "ID de l'utilisateur connecté non fourni." });
//     }

//     await myDataSource.getRepository(Commande).findOne({
//         where: {
//             id: parseInt(req.params.id),
//         },
//         relations: {
//             produitCommandes:{
//                 produit: true
//             },
//             coupon:true,
//             client: true,
//             moyenPaiement: true,
//             modeLivraison: true
//     },
//     })
//     .then(commande => {
//         if(commande === null) {
//           const message = `La commande  demandé n'existe pas. Réessayez avec un autre identifiant.`
//           return generateServerErrorCode(res,400,"L'id n'existe pas",message)
//         }
//         const message = `La commande a bien été trouvée.`
//         return success(res,200,commande,message);
//     })
//     .catch(error => {
//         const message = `La commande  n'a pas pu être récupéré. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getCommande = async (req: Request, res: Response) => {
  const userId = req.headers["userid"];

  if (!userId) {
    return res
      .status(400)
      .json({ message: "ID de l'utilisateur connecté non fourni." });
  }

  const user = await myDataSource.getRepository(User).findOne({
    where: { id: parseInt(userId as string) },
    relations: ["marchand"],
  });

  if (!user) {
    return res.status(400).json({ message: "Utilisateur non trouvé." });
  }

  const isMarchand = !!user.marchand;

  let query = myDataSource
    .getRepository(Commande)
    .createQueryBuilder("commande")
    .leftJoinAndSelect("commande.produitCommandes", "produitCommandes")
    .leftJoinAndSelect("produitCommandes.produit", "produit")
    .leftJoinAndSelect("commande.coupon", "coupon")
    .leftJoinAndSelect("commande.client", "client")
    .leftJoinAndSelect("commande.users", "users")
    .leftJoinAndSelect("commande.moyenPaiement", "moyenPaiement")
    .leftJoinAndSelect("commande.modeLivraison", "modeLivraison")
    .leftJoinAndSelect("commande.adresseLivraison", "adresseLivraison")
    .leftJoinAndSelect("adresseLivraison.pays", "pays")
    .leftJoinAndSelect("adresseLivraison.commune", "commune")
    .leftJoinAndSelect("commande.suivicommandes", "suivicommandes")
    .leftJoinAndSelect("suivicommandes.statutcommande", "statutcommande")
    .where("commande.id = :id", { id: parseInt(req.params.id) });

  if (isMarchand) {
    query = query.andWhere("produit.marchandId = :marchandId", {
      marchandId: user.marchand.id,
    });
  }

  query
    .getOne()
    .then((commande) => {
      if (commande === null) {
        const message = `La commande demandée n'existe pas. Réessayez avec un autre identifiant.`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }

      const message = `La commande a bien été trouvée.`;
      return success(res, 200, commande, message);
    })
    .catch((error) => {
      const message = `La commande n'a pas pu être récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const getProduitCommande = async (req: Request, res: Response) => {
  const userId = req.headers["userid"];

  if (!userId) {
    return res
      .status(400)
      .json({ message: "ID de l'utilisateur connecté non fourni." });
  }

  const user = await myDataSource.getRepository(User).findOne({
    where: { id: parseInt(userId as string) },
    relations: ["marchand"],
  });

  if (!user) {
    return res.status(400).json({ message: "Utilisateur non trouvé." });
  }

  try {
    const commande = await myDataSource
      .getRepository(Commande)
      .createQueryBuilder("commande")
      .leftJoinAndSelect("commande.produitCommandes", "produitCommandes")
      .leftJoinAndSelect("produitCommandes.produit", "produit")
      .leftJoinAndSelect("commande.coupon", "coupon")
      .leftJoinAndSelect("commande.client", "client")
      .leftJoinAndSelect("commande.moyenPaiement", "moyenPaiement")
      .leftJoinAndSelect("commande.modeLivraison", "modeLivraison")
      .leftJoinAndSelect("commande.suivicommandes", "suivicommandes")
      .leftJoinAndSelect("suivicommandes.statutcommande", "statutcommande")
      .where("commande.id = :id", { id: parseInt(req.params.id) })
      .getOne();

    if (!commande) {
      const message = `La commande demandée n'existe pas. Réessayez avec un autre identifiant.`;
      return res.status(400).json({ message });
    }

    const totalProduits = commande.produitCommandes.length;

    const message = `La commande a bien été trouvée.`;
    return res.status(200).json({ data: { totalProduits } });
  } catch (error) {
    const message = `La commande n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return res.status(500).json({ error, message });
  }
};

export const updateCommande = async (req: Request, res: Response) => {
  const commande = await myDataSource.getRepository(Commande).findOne({
    where: {
      id: parseInt(req.params.id),
    },
    relations: {
      produitCommandes: true,
      coupon: true,
      client: true,
      moyenPaiement: true,
      modeLivraison: true,
    },
  });
  if (!commande) {
    return generateServerErrorCode(
      res,
      400,
      "L'id n'existe pas",
      "Cette commande   existe déjà"
    );
  }
  myDataSource.getRepository(Commande).merge(commande, req.body);
  const errors = await validate(commande);
  if (errors.length > 0) {
    const message = validateMessage(errors);
    return generateServerErrorCode(res, 400, errors, message);
  }
  await myDataSource
    .getRepository(Commande)
    .save(commande)
    .then((commande) => {
      const message = `La commande  ${commande.id} a bien été modifiée.`;
      return success(res, 200, commande, message);
    })
    .catch((error) => {
      if (error instanceof ValidationError) {
        return generateServerErrorCode(
          res,
          400,
          error,
          "Cette commande existe déjà"
        );
      }
      if (error.code == "ER_DUP_ENTRY") {
        return generateServerErrorCode(
          res,
          400,
          error,
          "Cette commande existe déjà"
        );
      }
      const message = `La commande  n'a pas pu être ajouté. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
      // res.status(500).json({ message, data: error })
    });
};

export const deleteCommande = async (req: Request, res: Response) => {
  const resultat = await checkRelationsOneToMany(
    "Commande",
    parseInt(req.params.id)
  );
  await myDataSource
    .getRepository(Commande)
    .findOne({
      where: {
        id: parseInt(req.params.id),
      },
      relations: {
        produitCommandes: true,
        coupon: true,
        client: true,
        moyenPaiement: true,
        modeLivraison: true,
      },
    })
    .then((commande) => {
      if (commande === null) {
        const message = `La commande  demandé n'existe pas. Réessayez avec un autre identifiant.`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }

      if (resultat) {
        const message = `Cette commande  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`;
        return generateServerErrorCode(
          res,
          400,
          "Cette commande  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",
          message
        );
      } else {
        myDataSource
          .getRepository(Commande)
          .softRemove(commande)
          .then((_) => {
            const message = `La commande  avec l'identifiant n°${commande.id} a bien été supprimé.`;
            return success(res, 200, commande, message);
          });
      }
    })
    .catch((error) => {
      const message = `La commande  n'a pas pu être supprimé. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const deleteLivreurCommande = async (req: Request, res: Response) => {
  const userId = req.params.userId;
  const commandeId = req.params.commandeId;

  console.log("req", req.headers);
  try {
    const user = await myDataSource
      .getRepository(User)
      .findOneBy({ id: parseInt(userId as string) });

    if (!user) {
      const message = `L'utilisateur avec l'identifiant n°${userId} n'existe pas. Réessayez avec un autre identifiant.`;
      return generateServerErrorCode(
        res,
        400,
        "L'utilisateur n'existe pas",
        message
      );
    }

    if (commandeId) {
      const deleteLivreurCommandeQuery = `
                DELETE FROM commande_livreur 
                WHERE userId = ? AND commandeId = ?;
            `;
      await myDataSource.query(deleteLivreurCommandeQuery, [
        userId,
        commandeId,
      ]);

      const message = `Le livreur avec l'identifiant n°${userId} a bien été retiré des livreurs.`;
      return success(res, 200, { userId, commandeId }, message);
    } else {
      const message = `L'identifiant de la commande est requis.`;
      return generateServerErrorCode(
        res,
        400,
        "L'identifiant de la commune est requis",
        message
      );
    }
  } catch (error) {
    const message = `Le livreur n'a pas pu être supprimé. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

// export const getSuiviCommandeSuivivant = async (req: Request, res: Response) => {
//     const commandeId = req.params.commandeId;
//     const last = await myDataSource.getRepository(SuiviCommande)
//         .createQueryBuilder("suivicommande")
//         .leftJoinAndSelect("suivicommande.statutcommande", "statutcommande")
//         .where("suivicommande.commandeId = :commandeId", { commandeId })
//         .orderBy("suivicommande.dateSuivi", "DESC")
//         .getOne();

//     if (!last) {
//         return res.status(404).send("Aucun suivi trouvé pour cette commande.");
//     }

//     const ordreSuivant = last.statutcommande.ordre + 1;
//     const statusSuivant = await myDataSource.getRepository(StatutCommande)
//         .createQueryBuilder("statutcommande")
//         .where("statutcommande.ordre = :ordreSuivant", { ordreSuivant })
//         .andWhere("statutcommande.deletedAt IS NULL")
//         .getOne();

//         if (!statusSuivant) {
//             return res.json({ isLastStatus: true });
//         }

//         //if (!statusSuivant) {
//             //     return res.status(404).send("Aucun statut trouvé pour l'ordre suivant.");
//             // }

//         //    return res.json({ libelle: statusSuivant.libelle, ordre: ordreSuivant });

//         return res.json({ libelle: statusSuivant.libelle, ordre: ordreSuivant, isLastStatus: false });
//     };

export const getSuiviCommandeSuivivant = async (
  req: Request,
  res: Response
) => {
  const commandeId = req.params.commandeId;
  const last = await myDataSource
    .getRepository(SuiviCommande)
    .createQueryBuilder("suivicommande")
    .leftJoinAndSelect("suivicommande.statutcommande", "statutcommande")
    .where("suivicommande.commandeId = :commandeId", { commandeId })
    .orderBy("suivicommande.dateSuivi", "DESC")
    .getOne();

  let ordreSuivant, statusSuivant;

  if (last) {
    ordreSuivant = last.statutcommande.ordre + 1;
    statusSuivant = await myDataSource
      .getRepository(StatutCommande)
      .createQueryBuilder("statutcommande")
      .where("statutcommande.ordre = :ordreSuivant", { ordreSuivant })
      .andWhere("statutcommande.deletedAt IS NULL")
      .getOne();
  } else {
    ordreSuivant = 1;
    statusSuivant = await myDataSource
      .getRepository(StatutCommande)
      .createQueryBuilder("statutcommande")
      .where("statutcommande.ordre = :ordreSuivant", { ordreSuivant })
      .andWhere("statutcommande.deletedAt IS NULL")
      .getOne();
  }

  if (!statusSuivant) {
    return res.status(404).send("Aucun statut trouvé pour l'ordre suivant.");
  }

  return res.json({ libelle: statusSuivant.libelle, ordre: ordreSuivant });
};

export const isLastStatus = async (req: Request, res: Response) => {
  const commandeId = req.params.commandeId;

  const lastSuivi = await myDataSource
    .getRepository(SuiviCommande)
    .createQueryBuilder("suivicommande")
    .leftJoinAndSelect("suivicommande.statutcommande", "statutcommande")
    .where("suivicommande.commandeId = :commandeId", { commandeId })
    .orderBy("suivicommande.dateSuivi", "DESC")
    .getOne();

  if (!lastSuivi) {
    return res.status(200).json({ isLastStatus: false });
  }

  const maxOrdre = await myDataSource
    .getRepository(StatutCommande)
    .createQueryBuilder("statutcommande")
    .select("MAX(statutcommande.ordre)", "maxOrdre")
    .getRawOne();

  const isLast = lastSuivi.statutcommande.ordre === maxOrdre.maxOrdre;

  return res.status(200).json({ isLastStatus: isLast });
};

export const createSuivi = async (req: Request, res: Response) => {
  const { commandeId, ordreSuivant, libelleSuivant, observation } = req.body;
  console.log("Création suivi", req.body);
  try {
    const commandeRepository = myDataSource.getRepository(Commande);
    const statutCommandeRepository = myDataSource.getRepository(StatutCommande);
    const suiviCommandeRepository = myDataSource.getRepository(SuiviCommande);

    const commande = await commandeRepository.findOne({
      where: { id: commandeId },
    });

    if (!commande) {
      return res.status(404).json({ message: "Commande non trouvée" });
    }

    const statutCommande = await statutCommandeRepository.findOne({
      where: { ordre: ordreSuivant, libelle: libelleSuivant },
    });

    if (!statutCommande) {
      return res.status(404).json({ message: "Statut commande non trouvé" });
    }

    const nouveauSuivi = new SuiviCommande();
    nouveauSuivi.commande = commande;
    nouveauSuivi.dateSuivi = new Date();
    nouveauSuivi.statutcommande = statutCommande;
    nouveauSuivi.observation = observation;

    await suiviCommandeRepository.save(nouveauSuivi);

    const message = "La prochaine étape a été validée";
    // res.status(200).json(nouveauSuivi);
    return success(res, 200, nouveauSuivi, message);
  } catch (error) {
    console.error("Erreur lors de la création du suivi", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
