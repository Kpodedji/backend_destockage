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
import { Organes } from "../entity/Organes";

/*export const assignPosteToMandature = async (req: Request, res: Response) => {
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
  // Vérifier si cet organe est déjà assigné dans cette mandature
const organeId = assignations[0].organeId; // tu dois envoyer organeId dans chaque assignation
if (!organeId) {
  return generateServerErrorCode(
    res,
    400,
    "Requête invalide",
    "organeId manquant dans les assignations"
  );
}

const existingAssign = await myDataSource.getRepository(PostMembreMandature).findOne({
  where: {
    mandature: { id: mandatureId },
    poste: { organe: { id: organeId } }
  },
  relations: ["poste", "poste.organe"]
});

if (existingAssign) {
  return generateServerErrorCode(
    res,
    400,
    "Cet organe a déjà été attribué dans cette mandature",
    `L’organe sélectionné est déjà associé à la mandature ${mandatureId}`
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
};*/


export const assignPosteToMandature = async (req: Request, res: Response) => {
  // 1. Récupérer mandatureId et assignations depuis req.body (même en multipart)
  const mandatureId = req.body.mandatureId;
  let assignations = req.body.assignations;

  console.log("mandatureId:", mandatureId);
  console.log("assignations brut:", assignations);
  console.log("req.body complet:", req.body);
  console.log("req.files:", req.files);

  if (!mandatureId) {
    return generateServerErrorCode(res, 400, "mandatureId manquant", "mandatureId est requis");
  }

  if (!assignations) {
    return generateServerErrorCode(res, 400, "assignations manquantes", "assignations sont requises");
  }

  // 2. Parse assignations si c'est une string
  if (typeof assignations === "string") {
    try {
      assignations = JSON.parse(assignations);
    } catch (error) {
      return res.status(400).json({ error: "Format assignations invalide" });
    }
  }

  if (!Array.isArray(assignations) || assignations.length === 0) {
    return generateServerErrorCode(res, 400, "Aucune assignation", "Aucune assignation valide");
  }
// Vérifier si cet organe est déjà assigné dans cette mandature
const organeId = assignations[0].organeId; // tu dois envoyer organeId dans chaque assignation
if (!organeId) {
  return generateServerErrorCode(
    res,
    400,
    "Requête invalide",
    "organeId manquant dans les assignations"
  );
}

const existingAssign = await myDataSource.getRepository(PostMembreMandature).findOne({
  where: {
    mandature: { id: mandatureId },
    poste: { organe: { id: organeId } }
  },
  relations: ["poste", "poste.organe"]
});

if (existingAssign) {
  return generateServerErrorCode(
    res,
    400,
    "Cet organe a déjà été attribué dans cette mandature",
    `L’organe sélectionné est déjà associé à cette mandature `
  );
}

  try {
    await myDataSource.manager.transaction(async (transactionalEntityManager) => {
      // Récupérer la mandature
      const mandature = await transactionalEntityManager.findOne(Mandature, {
        where: { id: mandatureId },
      });

      if (!mandature) {
        throw new Error(`Mandature avec l'id ${mandatureId} introuvable`);
      }

      const newAssociations: PostMembreMandature[] = [];

      for (const assign of assignations) {
        let membreId: number;

        // Cas 1 : Membre existant
        if (assign.membreId && assign.membreId > 0) {
          membreId = assign.membreId;

          const membreExists = await transactionalEntityManager.findOne(Membre, {
            where: { id: membreId },
          });

          if (!membreExists) {
            throw new Error(`Membre avec l'id ${membreId} n'existe pas`);
          }
        } 
        // Cas 2 : Nouveau membre
        else if (assign.nom && assign.prenom) {
          const newMembre = new Membre();
          newMembre.nom = assign.nom;
          newMembre.prenom = assign.prenom;

          // Gestion de l'image
          let imageFileName = null;
          const fileKey = `image_${assign.posteId}`;

          if (req.files && req.files[fileKey]) {
            const uploadedFile = Array.isArray(req.files[fileKey])
              ? req.files[fileKey][0]
              : req.files[fileKey];

            imageFileName = uploadedFile.filename || uploadedFile.originalname;
            console.log(`Image uploadée pour poste ${assign.posteId}:`, imageFileName);
          }

          newMembre.urlImage = imageFileName;
          const savedMembre = await transactionalEntityManager.save(newMembre);
          membreId = savedMembre.id;
        } else {
          throw new Error("Données membre invalides");
        }

        // Créer l'association
        const association = new PostMembreMandature();
        association.mandature = mandature;
        association.poste = { id: assign.posteId } as Postes;
        association.membre = { id: membreId } as Membre;

        newAssociations.push(association);
      }

      await transactionalEntityManager.save(newAssociations);
    });

    return success(res, 201, null, "Assignations enregistrées avec succès");
  } catch (error: any) {
    console.error("Erreur transaction:", error.message);
    return generateServerErrorCode(
      res,
      500,
      error.message,
      "Échec de l'assignation des postes"
    );
  }
};
/*export const getAllPostMembreMandature = async (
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
};*/

export const getAllPostMembreMandature = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, searchTerm = "" } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Construction de la requête de base
    let query = myDataSource
      .getRepository(PostMembreMandature)
      .createQueryBuilder("pmm")
      .leftJoinAndSelect("pmm.poste", "poste")
      .leftJoinAndSelect("pmm.membre", "membre")
      .leftJoinAndSelect("pmm.mandature", "mandature")
      .where("pmm.deletedAt IS NULL")
      .andWhere("poste.deletedAt IS NULL")
      .andWhere("membre.deletedAt IS NULL")
      .andWhere("mandature.deletedAt IS NULL");

    // Recherche intelligente (si searchTerm existe)
    if (searchTerm && searchTerm !== "") {
      const search = `%${searchTerm}%`;

      query = query.andWhere(
        new Brackets((qb) => {
          qb.where("membre.nom LIKE :search", { search })
            .orWhere("membre.prenom LIKE :search", { search })
            .orWhere("poste.nomPoste LIKE :search", { search })
            .orWhere("mandature.libelle LIKE :search", { search })
            .orWhere("CAST(pmm.id AS CHAR) LIKE :search", { search })
            .orWhere("CAST(membre.id AS CHAR) LIKE :search", { search })
            .orWhere("CAST(poste.id AS CHAR) LIKE :search", { search })
            .orWhere("CAST(mandature.id AS CHAR) LIKE :search", { search });
        })
      );
    }

    // Tri + pagination
    query = query.orderBy("pmm.id", "DESC").skip(skip).take(limitNum);

    // Exécution
    const [data, totalElements] = await query.getManyAndCount();

    // Formatage propre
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
              ? `${process.env.APP_URL || 'http://localhost:8080'}/membres/${item.membre.urlImage}`
              : null,
          }
        : null,
      mandature: item.mandature
        ? { id: item.mandature.id, libelle: item.mandature.libelle }
        : null,
      createdAt: item.createdAt,
    }));

    const totalPages = Math.ceil(totalElements / limitNum);

    return success(
      res,
      200,
      {
        data: formatted,
        totalElements,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
      },
      "Liste des assignations récupérée avec succès"
    );
  } catch (error: any) {
    console.error("Erreur getAllPostMembreMandature :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur lors de la récupération des assignations"
    );
  }
};

/*export const getAllPostMembreMandatures = async (req: Request, res: Response) => {
  try {
    const pmmRepo = myDataSource.getRepository(PostMembreMandature);

    const data = await pmmRepo
      .createQueryBuilder("pmm")
      .leftJoinAndSelect("pmm.poste", "poste")
      .leftJoinAndSelect("poste.organe", "organe")               //  Ajout organe
      .leftJoinAndSelect("poste.arrondissement", "arrondissement") //  Ajout arrondissement
      .leftJoinAndSelect("pmm.membre", "membre")
      .leftJoinAndSelect("pmm.mandature", "mandature")
      .where("pmm.deletedAt IS NULL")
      .andWhere("poste.deletedAt IS NULL")
      .andWhere("membre.deletedAt IS NULL")
      .andWhere("mandature.deletedAt IS NULL")
      .orderBy("organe.id", "ASC")
      .addOrderBy("poste.numeroOrdre", "ASC")
      .getMany();

    // ️RESTRUCTURATION : organes → postes → membre
    const organesMap: any = {};

    data.forEach((item) => {
      if (!item.poste || !item.poste.organe) return;

      const org = item.poste.organe;

      if (!organesMap[org.id]) {
        organesMap[org.id] = {
          id: org.id,
          nom: org.nom,
          postes: [],
        };
      }

      organesMap[org.id].postes.push({
        id: item.poste.id,
        numeroOrdre: item.poste.numeroOrdre,
        nomPoste: item.poste.nomPoste,
        arrondissement: item.poste.arrondissement
          ? {
              id: item.poste.arrondissement.id,
              nom: item.poste.arrondissement.libelle,
            }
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
          ? {
              id: item.mandature.id,
              libelle: item.mandature.libelle,
            }
          : null,
      });
    });

    const organes = Object.values(organesMap);

    return success(
      res,
      200,
      organes,
      "Liste des organes avec postes, membres et arrondissements récupérée avec succès."
    );
  } catch (error) {
    console.error("Erreur lors de la récupération :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur serveur lors de la récupération des organes."
    );
  }
};*/


export const getAllPostMembreMandaturesbon = async (req: Request, res: Response) => {
  try {
    const pmmRepo = myDataSource.getRepository(PostMembreMandature);

    const data = await pmmRepo
      .createQueryBuilder("pmm")
      .leftJoinAndSelect("pmm.poste", "poste")
      .leftJoinAndSelect("poste.organe", "organe")
      .leftJoinAndSelect("poste.arrondissement", "arrondissement")
      .leftJoinAndSelect("pmm.membre", "membre")
      .leftJoinAndSelect("pmm.mandature", "mandature")
      .where("pmm.deletedAt IS NULL")
      .andWhere("poste.deletedAt IS NULL")
      .andWhere("organe.deletedAt IS NULL")
      .getMany();

    // Regroupement par (Organe + Mandature)
    const grouped = new Map<string, any>();

    data.forEach((item) => {
      if (!item.poste?.organe || !item.mandature) return;

      const key = `${item.poste.organe.id}-${item.mandature.id}`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          organeId: item.poste.organe.id,
          organeNom: item.poste.organe.nom,
          mandatureId: item.mandature.id,
          mandatureLibelle: item.mandature.libelle,
          postes: [],
        });
      }

      const entry = grouped.get(key)!;

      entry.postes.push({
        id: item.poste.id,
        numeroOrdre: item.poste.numeroOrdre,
        nomPoste: item.poste.nomPoste,
        arrondissement: item.poste.arrondissement
          ? { id: item.poste.arrondissement.id, libelle: item.poste.arrondissement.libelle }
          : null,
        membre: item.membre
          ? {
              id: item.membre.id,
              nom: item.membre.nom,
              prenom: item.membre.prenom,
              urlImage: item.membre.urlImage ? `membres/${item.membre.urlImage}` : null,
            }
          : null,
      });
    });

    // Tri : dernière mandature en haut, puis par nom d'organe
    const result = Array.from(grouped.values()).sort((a, b) => {
      if (a.mandatureLibelle !== b.mandatureLibelle) {
        return b.mandatureLibelle.localeCompare(a.mandatureLibelle);
      }
      return a.organeNom.localeCompare(b.organeNom);
    });

    // Tri des postes par numéro d'ordre
    result.forEach(group => {
      group.postes.sort((a: any, b: any) => a.numeroOrdre - b.numeroOrdre);
    });

    return success(res, 200, result, "Liste récupérée avec succès");
  } catch (err: any) {
    console.error(err);
    return generateServerErrorCode(res, 500, err.message, "Erreur serveur");
  }
};



// GET /pmms - Liste avec pagination + recherche + filtre mandature
export const getAllPostMembreMandatures = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.mot as string) || "";
    const mandatureId = req.query.mandatureId ? parseInt(req.query.mandatureId as string) : null;

    const pmmRepo = myDataSource.getRepository(PostMembreMandature);

    let query = pmmRepo.createQueryBuilder("pmm")
      .leftJoinAndSelect("pmm.poste", "poste")
      .leftJoinAndSelect("poste.organe", "organe")
      .leftJoinAndSelect("poste.arrondissement", "arrondissement")
      .leftJoinAndSelect("pmm.membre", "membre")
      .leftJoinAndSelect("pmm.mandature", "mandature")
      .where("pmm.deletedAt IS NULL")
      .andWhere("poste.deletedAt IS NULL")
      .andWhere("organe.deletedAt IS NULL");

    // Recherche par mot-clé
    if (search) {
      query = query.andWhere(
        "(organe.nom LIKE :search OR poste.nomPoste LIKE :search OR membre.nom LIKE :search OR membre.prenom LIKE :search)",
        { search: `%${search}%` }
      );
    }

    // Filtre par mandature
    if (mandatureId) {
      query = query.andWhere("mandature.id = :mandatureId", { mandatureId });
    }

    const [items, total] = await query
      .orderBy("mandature.libelle", "DESC")
      .addOrderBy("organe.nom", "ASC")
      .addOrderBy("poste.numeroOrdre", "ASC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    // Regroupement par Organe + Mandature
    const grouped = new Map<string, any>();

    items.forEach(item => {
      if (!item.poste?.organe || !item.mandature) return;

      const key = `${item.poste.organe.id}-${item.mandature.id}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          organeId: item.poste.organe.id,
          organeNom: item.poste.organe.nom,
          mandatureId: item.mandature.id,
          mandatureLibelle: item.mandature.libelle,
          postes: []
        });
      }

      grouped.get(key)!.postes.push({
        id: item.poste.id,
        numeroOrdre: item.poste.numeroOrdre,
        nomPoste: item.poste.nomPoste,
        arrondissement: item.poste.arrondissement ? {
          id: item.poste.arrondissement.id,
          libelle: item.poste.arrondissement.libelle
        } : null,
        membre: item.membre ? {
          id: item.membre.id,
          nom: item.membre.nom,
          prenom: item.membre.prenom,
          urlImage: item.membre.urlImage ? `membres/${item.membre.urlImage}` : null
        } : null
      });
    });

    const result = Array.from(grouped.values());
    result.forEach(g => g.postes.sort((a: any, b: any) => a.numeroOrdre - b.numeroOrdre));

    return res.status(200).json({
      success: true,
      data: result,
      totalPages: Math.ceil(total / limit),
      totalElements: total,
      currentPage: page
    });

  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};

// DELETE /pmms/organe/:organeId/mandature/:mandatureId
export const deleteByOrganeAndMandature = async (req: Request, res: Response) => {
  try {
    const { organeId, mandatureId } = req.params;

    await myDataSource.getRepository(PostMembreMandature)
      .createQueryBuilder()
      .softDelete()
      .from(PostMembreMandature)
      .where("poste.organeId = :organeId AND mandatureId = :mandatureId", {
        organeId: parseInt(organeId),
        mandatureId: parseInt(mandatureId)
      })
      .execute();

    return res.status(200).json({ success: true, message: "Supprimé avec succès" });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Erreur suppression" });
  }
};
export const getPostMembreMandature = async (req: Request, res: Response) => {
  try {
    const mandatureId = Number(req.params.mandatureId);

    // Vérification du paramètre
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

export const getPMM = async (req: Request, res: Response) => {
  await myDataSource
    .getRepository(PostMembreMandature)
    .findOne({
      where: {
        id: parseInt(req.params.id),
      },
      relations: {
        poste: true,
        membre: true,
        mandature: true,
      },
    })
    .then((postemm) => {
      if (postemm === null) {
        const message = `Les données demandées n'existe pas. Réessayez avec un autre identifiant`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }
      const message = `Données trouvées.`;
      return success(res, 200, postemm, message);
    })
    .catch((error) => {
      const message = ` La donnée n'a pas pu etre récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

// controllers/organesController.ts

export const getOrganeWithAssignations = async (req: Request, res: Response) => {
  try {
    const organeId = Number(req.params.organeId);
    const mandatureId = req.query.mandatureId ? Number(req.query.mandatureId) : null;

    console.log("\n========================= ⚡ API CALL: getOrganeWithAssignations ⚡ =========================");
    console.log("📥 Paramètres reçus :", { organeId, mandatureId });

    if (!organeId) {
      console.log("❌ organeId manquant !");
      return generateServerErrorCode(res, 400, "ID manquant", "L'ID de l'organe est requis.");
    }

    console.log("🔎 Chargement organe + postes...");

    const organe = await myDataSource.getRepository(Organes).findOne({
      where: { id: organeId },
      relations: {
        postes: {
          arrondissement: true
        }
      }
    });

    console.log("📌 Organe récupéré :", organe ? organe.nom : "NULL");

    if (!organe) {
      console.log("❌ Aucun organe trouvé.");
      return generateServerErrorCode(res, 404, "Non trouvé", "Aucun organe trouvé.");
    }

    console.log(`🗂 Nombre de postes trouvés : ${organe.postes.length}`);

    const postesWithMembers = await Promise.all(
      organe.postes.map(async (poste: Postes) => {
        console.log("\n------------------ Poste ------------------");
        console.log("🪪 Poste :", { id: poste.id, nomPoste: poste.nomPoste, numeroOrdre: poste.numeroOrdre });

        let membre = null;

        if (mandatureId) {
          console.log(`🔎 Recherche PMM pour poste ${poste.id} et mandature ${mandatureId} ...`);

          const pmm = await myDataSource.getRepository(PostMembreMandature).findOne({
            where: {
              poste: { id: poste.id },
              mandature: { id: mandatureId }
            },
            relations: ["membre", "mandature", "poste"]
          });

          console.log("➡ Résultat PMM :", pmm);

          if (pmm) {
            console.log("✅ Membre trouvé :", pmm.membre?.nom?? pmm.membre?.id);
            membre = pmm.membre;
          } else {
            console.log("⚠ Aucun membre assigné à ce poste pour cette mandature.");
          }
        } else {
          console.log("⚠ mandatureId absent → Pas de recherche de membres");
        }

        return {
          id: poste.id,
          nomPoste: poste.nomPoste,
          numeroOrdre: poste.numeroOrdre,
          membre
        };
      })
    );

    console.log("\n📤 Résultat final envoyé au frontend:");
    console.dir(
      {
        id: organe.id,
        nom: organe.nom,
        postes: postesWithMembers
      },
      { depth: 5 }
    );
    console.log("=================================================================================\n");

    return success(
      res,
      200,
      {
        id: organe.id,
        nom: organe.nom,
        postes: postesWithMembers
      },
      "Organe récupéré avec succès."
    );

  } catch (error) {
    console.error("💥 Erreur getOrganeWithAssignations:", error);
    return generateServerErrorCode(res, 500, error, "Erreur serveur lors de la récupération.");
  }
};

export const updateAssignationsForOrgane = async (req: Request, res: Response) => {
  const organeId = Number(req.params.organeId);
  let { mandatureId, assignations } = req.body;

  if (!organeId) {
    return generateServerErrorCode(res, 400, "ID organe manquant", "Paramètre organeId requis");
  }
  if (!mandatureId || !assignations) {
    return generateServerErrorCode(res, 400, "Paramètres manquants", "mandatureId et assignations sont requis");
  }

  if (typeof assignations === "string") {
    try { assignations = JSON.parse(assignations); }
    catch { return generateServerErrorCode(res, 400, "assignations invalide", "JSON malformed"); }
  }

  if (!Array.isArray(assignations)) {
    return generateServerErrorCode(res, 400, "assignations invalide", "Doit être un tableau");
  }

  try {
    await myDataSource.manager.transaction(async (manager) => {

      const orgRepo = manager.getRepository(Organes);
      const mandRepo = manager.getRepository(Mandature);
      const posteRepo = manager.getRepository(Postes);
      const membreRepo = manager.getRepository(Membre);
      const pmmRepo = manager.getRepository(PostMembreMandature);

      const organe = await orgRepo.findOne({ where: { id: organeId } });
      if (!organe) throw new Error("Organe introuvable");

      const mandature = await mandRepo.findOne({ where: { id: mandatureId } });
      if (!mandature) throw new Error("Mandature introuvable");

      for (const assign of assignations) {

        const posteId = Number(assign.posteId);
        if (!posteId) throw new Error("posteId manquant dans assignations");

        const poste = await posteRepo.findOne({
          where: { id: posteId },
          relations: ["organe"],
        });

        if (!poste) throw new Error(`Poste ${posteId} introuvable`);
        if (poste.organe.id !== organeId) {
          throw new Error(`Le poste ${posteId} n'appartient pas à l'organe ${organeId}`);
        }

        // Suppression assignation
        if (!assign.membre) {
          const existing = await pmmRepo.findOne({
            where: { poste: { id: posteId }, mandature: { id: mandatureId } },
          });
          if (existing) await pmmRepo.remove(existing);
          continue;
        }

        // Membre existant ou création
        let membreId: number;

        if (assign.membre.id) {
          membreId = Number(assign.membre.id);
          const memberCheck = await membreRepo.findOne({ where: { id: membreId } });
          if (!memberCheck) throw new Error(`Membre ${membreId} introuvable`);
        } else {
          const newMember = membreRepo.create({
            nom: assign.membre.nom,
            prenom: assign.membre.prenom,
            urlImage: null
          });
          const saved = await membreRepo.save(newMember);
          membreId = saved.id;
        }

        // Récupération de l'assignation existante AVANT test conflit
        const existingPMM = await pmmRepo.findOne({
          where: { poste: { id: posteId }, mandature: { id: mandatureId } },
        });

        // Vérification conflit
        const conflict = await pmmRepo
          .createQueryBuilder("pmm")
          .leftJoin("pmm.poste", "p")
          .where("pmm.membreId = :membreId", { membreId })
          .andWhere("pmm.mandatureId = :mandatureId", { mandatureId })
          .andWhere("p.organeId = :organeId", { organeId })
          // 👉 exclure l’assignation actuelle dans un update
          .andWhere(existingPMM ? "pmm.id != :currentId" : "1=1", {
            currentId: existingPMM?.id ?? 0
          })
          .getOne();

        if (conflict) {
          throw new Error("Conflit : ce membre a déjà un poste dans cet organe pour cette mandature");
        }

        // Mise à jour ou création assignation
        if (existingPMM) {
          existingPMM.membre = { id: membreId } as Membre;
          await pmmRepo.save(existingPMM);
        } else {
          const newAssoc = pmmRepo.create({
            poste: { id: posteId },
            mandature: { id: mandatureId },
            membre: { id: membreId }
          });
          await pmmRepo.save(newAssoc);
        }
      }
    });

    // Renvoi état mis à jour
    const orgRepo = myDataSource.getRepository(Organes);
    const org = await orgRepo.findOne({
      where: { id: organeId },
      relations: { postes: { arrondissement: true } }
    });

    const postesWithMembers = await Promise.all(
      org.postes.map(async poste => {
        const pmm = await myDataSource.getRepository(PostMembreMandature).findOne({
          where: { poste: { id: poste.id }, mandature: { id: mandatureId } },
          relations: { membre: true }
        });
        return {
          id: poste.id,
          nomPoste: poste.nomPoste,
          numeroOrdre: poste.numeroOrdre,
          arrondissement: poste.arrondissement
            ? { id: poste.arrondissement.id, libelle: poste.arrondissement.libelle }
            : null,
          membre: pmm ? pmm.membre : null
        };
      })
    );

    return success(res, 200,
      { id: org.id, nom: org.nom, postes: postesWithMembers },
      "Assignations mises à jour avec succès"
    );

  } catch (err: any) {
    console.error("Erreur updateAssignationsForOrgane:", err);
    return generateServerErrorCode(res, 500, err, err.message);
  }
};


export const updatePMM = async (req: Request, res: Response) => {
  try {
    const { posteId, membreId, mandatureId, nouveauMembre } = req.body;
    const id = parseInt(req.params.id);

    const pmmRepo = myDataSource.getRepository(PostMembreMandature);
    const posteRepo = myDataSource.getRepository(Postes);
    const membreRepo = myDataSource.getRepository(Membre);
    const mandatureRepo = myDataSource.getRepository(Mandature);

    // Récupération du PMM existant
    const pmm = await pmmRepo.findOne({
      where: { id },
      relations: ["poste", "membre", "mandature"],
    });

    if (!pmm) {
      return generateServerErrorCode(
        res,
        400,
        "L'id n'existe pas",
        "Réessayez"
      );
    }

    // Chargement des entités liées
    const poste = await posteRepo.findOne({
      where: { id: posteId },
      relations: ["organe"],
    });

    const mandature = await mandatureRepo.findOneBy({ id: mandatureId });

    if (!poste || !mandature) {
      return generateServerErrorCode(
        res,
        400,
        "Le poste ou la mandature n'existe pas",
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
    console.log(" Poste:", poste);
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
    const doublon = await pmmRepo.findOne({
      where: {
        poste: { id: poste.id },
        membre: { id: membre.id },
        mandature: { id: mandature.id },
      },
    });

    if (doublon && doublon.id !== pmm.id) {
      return generateServerErrorCode(
        res,
        400,
        "Cette assignation existe déjà",
        "Impossible de créer un doublon."
      );
    }

    //Vérifier que le membre n’a pas déjà un autre poste dans le même organe
    const conflit = await pmmRepo
      .createQueryBuilder("pmm")
      .leftJoin("pmm.poste", "poste")
      .where("pmm.membreId = :membreId", { membreId: membre.id })
      .andWhere("pmm.mandatureId = :mandatureId", { mandatureId: mandature.id })
      .andWhere("poste.organeId = :organeId", { organeId: poste.organe.id })
      .andWhere("pmm.id != :id", { id })
      .getOne();

    if (conflit) {
      return generateServerErrorCode(
        res,
        400,
        "Conflit détecté",
        `Le membre ${membre.nom} ${membre.prenom} occupe déjà un poste dans cet organe pour cette mandature.`
      );
    }

    //Mise à jour
    pmm.poste = poste;
    pmm.membre = membre;
    pmm.mandature = mandature;

    const errors = await validate(pmm);
    if (errors.length > 0) {
      const message = validateMessage(errors);
      return generateServerErrorCode(res, 400, errors, message);
    }

    await pmmRepo.save(pmm);

    const message = `La modification de l'assignation ${pmm.id} a bien été effectuée.`;
    return success(res, 200, pmm, message);
  } catch (error: any) {
    console.error("Erreur updatePMM:", error);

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


export const deletePMM = async (req: Request, res: Response) => {
   const pmm= await myDataSource.getRepository(PostMembreMandature).findOne(
        {
            where: {
                id: parseInt(req.params.id),
            }
        }
     ) .then(pmm => {
        if(pmm === null) {
            const message= `La relation pooste-membre-mandature demandée n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }
         else {
            myDataSource.getRepository(PostMembreMandature).softRemove(pmm)
            .then(_ => {
                const message= `La  relation pooste-membre-mandature avec l'identifiant n°${pmm.id} a bien été supprimé`
                return success(res,200, pmm,message);
            })
        }
     }).catch(error => {
        const message = `La relation pooste-membre-mandature n'a pas pu être supprimée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}