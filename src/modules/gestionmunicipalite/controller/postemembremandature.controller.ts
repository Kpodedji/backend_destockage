import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Mandature } from "../entity/mandature";
import { Postes } from "../entity/Postes";
import { Membre } from "../entity/membres";
import { PostMembreMandature } from "../entity/postemembremandature";
import { Like } from "typeorm";
import { Brackets } from "typeorm";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const assignPosteToMandature = async (req: Request, res: Response) => {
  let { mandatureId, assignations } = req.body;
  if (!mandatureId || !assignations) {
    return generateServerErrorCode(
      res,
      400,
      "Requête invalide",
      "mandatureId et assignations sont requis"
    );
  }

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

      const newAssociations: PostMembreMandature[] = [];
      for (const assign of assignations) {
        let membreId: number;
        if (assign.membre.id) {
          //Si le membre existe déjà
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
            `🆕 Création d'un nouveau membre pour le poste ${assign.posteId}`
          );
          const newMembre = new Membre();
          newMembre.nom = assign.membre.nom;
          newMembre.prenom = assign.membre.prenom;
          // Gestion de l'image selon le type de requête
          let imageFileName = null;
          // 1. Vérifier si on a des fichiers uploadés via multer (multipart)
          if (req["files"] && req["files"][`image_${assign.posteId}`]) {
            const uploadedFile = req["files"][`image_${assign.posteId}`][0];
            imageFileName = uploadedFile.originalname;
            console.log(
              `📎 Fichier multer trouvé pour poste ${assign.posteId}:`,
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
        //On crée l'association
        const association = new PostMembreMandature();
        association.mandature = { id: mandatureId } as Mandature;
        association.poste = { id: assign.posteId } as Postes;
        association.membre = { id: membreId } as Membre;
        newAssociations.push(association);
      }
      console.log("Associations à enregistrer :", newAssociations);
      await transactionalEntityManager.save(newAssociations);
    })
    .then(() => {
      const message = `Les postes ont été attribués avec succès pour la mandature ${mandatureId}`;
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

export const getAllPostMembreMandature = async (
  req: Request,
  res: Response
) => {
  try {
    // Initialisation des paramètres de pagination et de recherche
    const { page, limit, searchTerm, startIndex, searchQueries } =
      paginationAndRechercheInit(req, PostMembreMandature);

    // Construction de la requête
    let reque = myDataSource
      .getRepository(PostMembreMandature)
      .createQueryBuilder("pmm")
      .leftJoinAndSelect("pmm.poste", "poste")
      .leftJoinAndSelect("pmm.membre", "membre")
      .leftJoinAndSelect("pmm.mandature", "mandature")
      .where("pmm.deletedAt IS NULL")
      .andWhere("poste.deletedAt IS NULL")
      .andWhere("membre.deletedAt IS NULL")
      .andWhere("mandature.deletedAt IS NULL")
      .orderBy("pmm.id", "DESC");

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
      poste: item.poste
        ? { id: item.poste.id, nomPoste: item.poste.nomPoste }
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

export const getPostMembreMandature = async (req: Request, res: Response) => {
  try {
    const mandatureId = Number(req.params.mandatureId);

    // ✅ Vérification du paramètre
    if (!mandatureId || isNaN(mandatureId)) {
      return generateServerErrorCode(
        res,
        400,
        "Requête invalide",
        "L'identifiant de la mandature est requis et doit être numérique"
      );
    }

    const repo = myDataSource.getRepository(PostMembreMandature);

    // Récupérer toutes les associations liées à la mandature
    const result = await repo.find({
      where: { mandature: { id: mandatureId } },
      relations: {
        poste: {
          organe: true,
          arrondissement: true,
        },
        membre: true,
        mandature: true,
      },
      order: {
        poste: { numeroOrdre: "ASC" },
      },
    });

    //  Aucun résultat trouvé
    if (!result || result.length === 0) {
      return success(
        res,
        200,
        [],
        `Aucune donnée trouvée pour la mandature ${mandatureId}`
      );
    }

    // Regroupement par organe
    const groupedByOrgane = result.reduce((acc, item) => {
      const organeName = item.poste?.organe?.nom || "Organe non défini";
      if (!acc[organeName]) acc[organeName] = [];

      acc[organeName].push({
        posteId: item.poste?.id,
        nomPoste: item.poste?.nomPoste,
        numeroOrdre: item.poste?.numeroOrdre,
        membre: item.membre
          ? {
              id: item.membre.id,
              nom: item.membre.nom,
              prenom: item.membre.prenom,
              urlImage: item.membre.urlImage,
            }
          : null,
        arrondissement: item.poste?.arrondissement?.libelle ?? null,
      });

      return acc;
    }, {} as Record<string, any[]>);

    //  Transformer l'objet en tableau propre
    const formatted = Object.entries(groupedByOrgane).map(
      ([organe, postes]) => ({
        organe,
        postes,
      })
    );

    // Retour final
    return success(
      res,
      200,
      formatted,
      `Liste des organes, postes et membres pour la mandature ${mandatureId}`
    );
  } catch (error) {
    console.error("Erreur lors de la récupération des postes/membres :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur lors de la récupération des postes et membres de la mandature"
    );
  }
};
