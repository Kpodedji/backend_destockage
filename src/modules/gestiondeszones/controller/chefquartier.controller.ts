import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { ValidationError, isArray, validate } from "class-validator";

import { Request, Response } from "express";
import { Membre } from "../../gestionmunicipalite/entity/membres";
import { Mandature } from "../../gestionmunicipalite/entity/mandature";
import { Quartier } from "../entity/Quartier";
import { Chefquartier } from "../entity/Chefquartier";
import { Brackets } from "typeorm";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { PostMembreMandature } from "../../gestionmunicipalite/entity/postemembremandature";

export const createChefQuartier = async (req: Request, res: Response) => {
  //  console.log("ssssssssssssssss", req.body);
  let { mandatureId, assignations } = req.body;
  if (!mandatureId || !assignations) {
    return generateServerErrorCode(
      res,
      400,
      "Requete invalide",
      "Aucune assignation trouvée"
    );
  }
  console.log("Données reçues:", req.body);
  // Parse assignations if it's a string
  if (typeof assignations === "string") {
    try {
      assignations = JSON.parse(assignations);
    } catch (error) {
      console.error("Error parsing assignations:", error);
      return res.status(400).json({ error: "Invalid assignations format" });
    }
  }

  if (!Array.isArray(assignations) || assignations.length === 0) {
    return generateServerErrorCode(
      res,
      400,
      "Requête invalide",
      "Aucune assignation valide trouvée"
    );
  }
  await myDataSource.manager
    .transaction(async (transactionalEntityManager) => {
      const mandature = await transactionalEntityManager.findOne(Mandature, {
        where: { id: mandatureId },
      });
      if (!mandature) throw new Error("Mandature introuvable");

      const newAssociations: Chefquartier[] = [];
      for (const assign of assignations) {
        let membreId: number;
        if (assign.membre.id) {
          membreId = assign.membre.id;
          const membreExists = await transactionalEntityManager.findOne(
            Membre,
            { where: { id: membreId } }
          );
          if (!membreExists)
            throw new Error(`Le membre avec l'id ${membreId} n'existe pas`);
        } else {
          //Si c'est un nouveau membre
          console.log(
            `🆕 Création d'un nouveau membre pour le poste ${assign.quartierId}`
          );
          const newMembre = new Membre();
          newMembre.nom = assign.membre.nom;
          newMembre.prenom = assign.membre.prenom;
          let imageFileName = null;
          // 1. Vérifier si on a des fichiers uploadés via multer (multipart)
          if (req["files"] && req["files"][`image_${assign.quartierId}`]) {
            const uploadedFile = req["files"][`image_${assign.quartierId}`][0];
            imageFileName = uploadedFile.originalname;
            console.log(
              `📎 Fichier multer trouvé pour poste ${assign.quartierId}:`,
              imageFileName
            );
          }
          // 3. Vérifier si urlImage est fourni dans assign.membre
          newMembre.urlImage = imageFileName;
          console.log(
            `💾 Sauvegarde membre avec image:`,
            imageFileName || "AUCUNE"
          );
          const savedMembre = await transactionalEntityManager.save(newMembre);
          membreId = savedMembre.id;
        }

        const association = new Chefquartier();
        association.mandature = { id: mandatureId } as Mandature;
        association.quartier = { id: assign.quartierId } as Quartier;
        association.membre = { id: membreId } as Membre;
        newAssociations.push(association);
      }
      console.log("Associations à enregistrer :", newAssociations);
      await transactionalEntityManager.save(newAssociations);
    })
    .then(() => {
      const message = `Les chefs quartiers ont été défini avec succès pour la mandature ${mandatureId}`;
      return success(res, 200, null, message);
    })
    .catch((error) => {
      console.error("Erreur :", error);
      return generateServerErrorCode(
        res,
        500,
        error,
        "Erreur lors de l'attribution des postes à la mandature"
      );
    });
};

export const getAllChefQuartier = async (req: Request, res: Response) => {
  try {
    const { page, limit, searchTerm, startIndex, searchQueries } =
      paginationAndRechercheInit(req, Chefquartier);
    let reque = myDataSource
      .getRepository(Chefquartier)
      .createQueryBuilder("chefquartier")
      .leftJoinAndSelect("chefquartier.quartier", "quartier")
      .leftJoinAndSelect("chefquartier.membre", "membre")
      .leftJoinAndSelect("chefquartier.mandature", "mandature")
      .where("chefquartier.deletedAt IS NULL")
      .andWhere("quartier.deletedAt IS NULL")
      .andWhere("membre.deletedAt IS NULL")
      .andWhere("mandature.deletedAt IS NULL")
      .orderBy("chefquartier.id", "ASC");

    // Gestion du filtre de recherche
    if (searchQueries.length > 0) {
      reque.andWhere(
        new Brackets((qb) => {
          qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
        })
      );
    }

    //  Pagination
    reque.skip(startIndex).take(limit);

    //  Exécution
    const [data, totalElements] = await reque.getManyAndCount();

    // Formatage des données
    const formatted = data.map((item) => ({
      id: item.id,
      quartier: item.quartier
        ? { id: item.quartier.id, libelle: item.quartier.libelle }
        : null,
      membre: item.membre
        ? {
            id: item.membre.id,
            nom: item.membre.nom,
            prenom: item.membre.prenom,
            urlImage: item.membre.urlImage
              ? `membres/${item.membre.urlImage}`
              : null,
          }
        : null,
      mandature: item.mandature
        ? { id: item.mandature.id, libelle: item.mandature.libelle }
        : null,
    }));
    // Calcul du nombre total de pages
    const totalPages = Math.ceil(totalElements / limit);

    // Réponse standardisée
    const message = "La liste des assignations a bien été récupérée.";
    return success(
      res,
      200,
      { data: formatted, totalPages, totalElements, limit },
      message
    );
  } catch (error) {
    const message = "Erreur lors de la récupération des assignations.";
    return generateServerErrorCode(res, 500, error, message);
  }
};


export const updateCHQ = async (req: Request, res: Response) => {
  try {
      console.log("BODY reçu :", req.body);
    const { quartierId, membreId, mandatureId, nouveauMembre } = req.body;
    const id = parseInt(req.params.id);

    const chefqRepo = myDataSource.getRepository(Chefquartier);
    const quartierRepo = myDataSource.getRepository(Quartier);
    const membreRepo = myDataSource.getRepository(Membre);
    const mandatureRepo = myDataSource.getRepository(Mandature);

    // Récupération du chq existant
    const chq = await chefqRepo.findOne({
      where: { id },
      relations: ["quartier", "membre", "mandature"],
    });

    if (!chq) {
      return generateServerErrorCode(
        res,
        400,
        "L'id n'existe pas",
        "Réessayez"
      );
    }
  console.log("quartierId :", quartierId, "mandatureId :", mandatureId);

    // Chargement des entités liées
    const quartier = await quartierRepo.findOne({
      where: { id: quartierId },
      relations: ["arrondissement"],
    });

    const mandature = await mandatureRepo.findOneBy({ id: mandatureId });

    if (!quartier || !mandature) {
      return generateServerErrorCode(
        res,
        400,
        "Le quartier ou la mandature n'existe pas",
        "Vérifiez les IDs"
      );
    }

    //Gestion du membre
    let membre = null;

    if (membreId) {
      membre = await membreRepo.findOneBy({ id: membreId });
    }

    if (!membre && nouveauMembre) {
      membre = membreRepo.create({
        nom: nouveauMembre.nom,
        prenom: nouveauMembre.prenom,
        urlImage: nouveauMembre.urlImage,
      });
      await membreRepo.save(membre);
    }
    console.log(" Quartier:", quartier);
    console.log("Mandature:", mandature);
    console.log("Membre:", membre);

    if (!membre) {
      return generateServerErrorCode(
        res,
        400,
        "Aucun membre valide fourni",
        "Soit fournissez membreId, soit un objet nouveauMembre"
      );
    }

    //Vérifier si la combinaison exacte existe déjà
    const doublon = await chefqRepo.findOne({
      where: {
        quartier: { id: quartier.id },
        membre: { id: membre.id },
        mandature: { id: mandature.id },
      },
    });

    if (doublon && doublon.id !== chq.id) {
      return generateServerErrorCode(
        res,
        400,
        "Cette assignation existe déjà",
        "Impossible de créer un doublon."
      );
    }

    //Vérifier que le membre n’a pas déjà un autre chefquartier dans le même organe
    const conflit = await chefqRepo
      .createQueryBuilder("chq")
      .leftJoin("chq.quartier", "quartier")
      .where("chq.membreId = :membreId", { membreId: membre.id })
      .andWhere("chq.mandatureId = :mandatureId", { mandatureId: mandature.id })
      .andWhere("quartier.arrondissementId = :arrondissementId", { arrondissementId: quartier.arrondissement.id })
      .andWhere("chq.id != :id", { id })
      .getOne();

    if (conflit) {
      return generateServerErrorCode(
        res,
        400,
        "Conflit détecté",
        `Le membre ${membre.nom} ${membre.prenom} est déjà chef quartier dans cet arrondissement pour cette mandature.`
      );
    }

    //Mise à jour
    chq.quartier = quartier;
    chq.membre = membre;
    chq.mandature = mandature;

    const errors = await validate(chq);
    if (errors.length > 0) {
      const message = validateMessage(errors);
      return generateServerErrorCode(res, 400, errors, message);
    }

    await chefqRepo.save(chq);

    const message = `La modification de l'assignation ${chq.id} a bien été effectuée.`;
    return success(res, 200, chq, message);
  } catch (error: any) {
    console.error("Erreur updateCHQ:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Conflit : doublon détecté."
      );
    }

    return generateServerErrorCode(
      res,
      500,
      error,
      "La modification n'a pas pu être effectuée. Réessayez plus tard."
    );
  }
};

export const getCHQ = async (req: Request, res: Response) => {
  await myDataSource
    .getRepository(Chefquartier)
    .findOne({
      where: {
        id: parseInt(req.params.id),
      },
      relations: {
        quartier: true,
        membre: true,
        mandature: true,
      },
    })
    .then((quartiercq) => {
      if (quartiercq === null) {
        const message = `Les données demandées n'existe pas. Réessayez avec un autre identifiant`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }
      const message = `Données trouvées.`;
      return success(res, 200, quartiercq, message);
    })
    .catch((error) => {
      const message = ` La donnée n'a pas pu etre récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};



export const deleteCHQ = async (req: Request, res: Response) => {
   const chq= await myDataSource.getRepository(Chefquartier).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            }
        }
     ) .then(chq => {
        if(chq === null) {
            const message= `La relation quartier-membre-mandature demandée n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
         else {
            myDataSource.getRepository(Chefquartier).softRemove(chq)
            .then(_ => {
                const message= `La  relation quartier-membre-mandature avec l'identifiant n°${chq.id} a bien été supprimé`
                return success(res,200, chq,message);
            })
        }
     }).catch(error => {
        const message = `La relation quartier-membre-mandature n'a pas pu être supprimée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}