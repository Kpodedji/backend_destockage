import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import {
  Brackets,
  Connection,
  EntityManager,
  createConnection,
  getConnection,
  getConnectionManager,
  getManager,
  getRepository,
} from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Organes } from "../entity/Organes";
import { Postes } from "../entity/Postes";
import { Arrondissement } from "../../gestiondeszones/entity/Arrondissement";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createOrganeWithPostes = async (req: Request, res: Response) => {
  const { nom, postes } = req.body;

  if (!nom || !Array.isArray(postes) || postes.length < 1) {
    return generateServerErrorCode(
      res,
      400,
      "Données manquantes",
      "Le nom ou les postes sont invalides."
    );
  }

  console.log("Reçu depuis le frontend :", req.body);

  await myDataSource.manager
    .transaction(async (transactionalEntityManager) => {
      // Créer l’organe
      const organe = new Organes();
      organe.nom = nom;
      const savedOrgane = await transactionalEntityManager.save(organe);

      // Créer les postes
      const postesToSave: Postes[] = [];

      for (let i = 0; i < postes.length; i++) {
        const pData = postes[i];
        const p = new Postes();
        p.nomPoste = postes[i].nomPoste;
        p.numeroOrdre = postes[i].numeroOrdre || i + 1;
        p.organe = savedOrgane;

        if (pData.arrondissementId) {
          const arrondissement = await transactionalEntityManager.findOneBy(
            Arrondissement,
            {
              id: pData.arrondissementId,
            }
          );

          if (!arrondissement) {
            throw new Error(
              `Arrondissement avec ID ${pData.arrondissementId} introuvable.`
            );
          }

          p.arrondissement = arrondissement;
        }
        //  else {
        //     throw new Error(`L'arrondissementId est requis pour le poste "${pData.nomPoste}".`);
        // }

        postesToSave.push(p);
      }

      await transactionalEntityManager.save(postesToSave);

      console.log("Organe et postes enregistrés :", savedOrgane, postesToSave);
    })
    .then(() => {
      const message = `L'organe et ses postes ont été enregistrés avec succès.`;
      return success(res, 200, null, message);
    })
    .catch((error) => {
      console.error(
        "Erreur lors de la création de l'organe et des postes :",
        error
      );
      return generateServerErrorCode(
        res,
        500,
        error,
        "Erreur serveur lors de la création de l'organe"
      );
    });
};

export const updateOrganeWithPostes = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nom, postes } = req.body;

  if (!id) {
    return generateServerErrorCode(
      res,
      400,
      "ID manquant",
      "L'ID de l'organe est requis."
    );
  }

  if (!nom || !Array.isArray(postes)) {
    return generateServerErrorCode(
      res,
      400,
      "Données invalides",
      "Le nom et la liste des postes sont requis."
    );
  }

  try {
    const organeRepository = myDataSource.getRepository(Organes);
    const posteRepository = myDataSource.getRepository(Postes);

    const organe = await organeRepository.findOne({
      where: { id: Number(id) },
      relations: ["postes"],
    });

    if (!organe) {
      return generateServerErrorCode(
        res,
        404,
        "Non trouvé",
        "Aucun organe trouvé avec cet ID."
      );
    }

    await myDataSource.manager.transaction(
      async (transactionalEntityManager) => {
        //1. Mise à jour du nom de l’organe
        organe.nom = nom;
        await transactionalEntityManager.save(organe);

        //  2. Gestion des postes
        const existingPostes = organe.postes || [];

        for (const p of postes) {
          if (p.id) {
            //  Mise à jour d’un poste existant
            const posteExist = existingPostes.find((ep) => ep.id === p.id);
            if (posteExist) {
              posteExist.nomPoste = p.nomPoste;
              posteExist.numeroOrdre = p.numeroOrdre;
              posteExist.arrondissement = p.arrondissementId;
              await transactionalEntityManager.save(posteExist);
            }
          } else {
            //  Ajout d’un nouveau poste
            const newPoste = new Postes();
            newPoste.nomPoste = p.nomPoste;
            newPoste.numeroOrdre = p.numeroOrdre || existingPostes.length + 1;
            newPoste.arrondissement = p.arrondissementId;
            newPoste.organe = organe;
            await transactionalEntityManager.save(newPoste);
          }
        }

        //  Supprimer les postes qui ne sont plus dans la liste
        const incomingIds = postes.filter((p) => p.id).map((p) => p.id);
        const postesToSoftDelete = existingPostes.filter(
          (ep) => !incomingIds.includes(ep.id)
        );
        if (postesToSoftDelete.length > 0) {
          await transactionalEntityManager.softRemove(postesToSoftDelete);
        }
      }
    );

    const updatedOrgane = await organeRepository.findOne({
      where: { id: Number(id) },
      relations: ["postes"],
    });

    return success(res, 200, updatedOrgane, "Organe et postes mis à jour avec succès.");
  } catch (error) {
    console.error("Erreur lors de la mise à jour :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur serveur lors de la mise à jour de l'organe."
    );
  }
};
export const getOrganesWithPostes1 = async (req: Request, res: Response) => {
  // Initialisation de la pagination et recherche (même fonction que dans getAllOrgane)
  const { page, limit, searchTerm, startIndex } = paginationAndRechercheInit(req, Organes);

  try {
    const repo = myDataSource.getRepository(Organes);

    // Construction de la requête avec QueryBuilder
    let query = repo
      .createQueryBuilder("organe")
      .leftJoinAndSelect("organe.postes", "poste")
      .leftJoinAndSelect("poste.arrondissement", "arrondissement")
      .where("organe.deletedAt IS NULL");

    // Recherche sur le nom de l'organe OU sur le nom du poste
    if (searchTerm && searchTerm.trim() !== "") {
      query = query.andWhere(
        `(organe.nom LIKE :search OR poste.nomPoste LIKE :search)`,
        { search: `%${searchTerm}%` }
      );
    }

    // Comptage total pour la pagination
    const totalElements = await query.getCount();

    // Récupération des données paginées + tri
    const organes = await query
      .orderBy("organe.id", "ASC")           // Tri principal sur l'organe
      .addOrderBy("poste.numeroOrdre", "ASC") // Tri secondaire sur les postes
      .skip(startIndex)
      .take(limit)
      .getMany();

    const totalPages = Math.ceil(totalElements / limit);

    return success(
      res,
      200,
      {
        data: organes,
        totalPages,
        totalElements,
        limit,
        page,
      },
      "Liste des organes et postes récupérée avec succès (avec recherche et pagination)."
    );
  } catch (error) {
    console.error("Erreur lors de la récupération des organes avec postes :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur serveur lors de la récupération des organes et postes."
    );
  }
};

/*export const getOrganesWithPostes = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, startIndex } = paginationAndRechercheInit(req, Organes);

  try {
    const repo = myDataSource.getRepository(Organes);

    let query = repo
      .createQueryBuilder("organe")
      .leftJoinAndSelect("organe.postes", "poste")
      .leftJoinAndSelect("poste.arrondissement", "arrondissement")
      .where("organe.deletedAt IS NULL");

    // RECHERCHE CORRIGÉE : on garde TOUS les organes qui matchent le critère
    if (searchTerm && searchTerm.trim() !== "") {
      const search = `%${searchTerm.trim()}%`;

      query = query.andWhere(
        new Brackets(qb => {
          qb.where("organe.nom LIKE :search") // organe.nom contient le terme
            .orWhere("EXISTS (SELECT 1 FROM poste p WHERE p.organeId = organe.id AND p.nomPoste ILIKE :search)");
        }),
        { search }
      );
    }

    // Comptage total (après filtre de recherche)
    const totalElements = await query.getCount();

    // Récupération paginée avec tri
    const organes = await query
      .orderBy("organe.id", "ASC")
      .addOrderBy("poste.numeroOrdre", "ASC")
      .skip(startIndex)
      .take(limit)
      .getMany();

    const totalPages = Math.ceil(totalElements / limit);

    return success(res, 200, {
      data: organes,
      totalPages,
      totalElements,
      limit,
      page,
      currentPage: page,
    }, "Liste des organes et postes récupérée avec succès.");
  } catch (error) {
    console.error("Erreur getOrganesWithPostes :", error);
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
  }
};*/

/*export const getOrganesWithPostes = async (req: Request, res: Response) => {

  const { page, limit, searchTerm, startIndex } = paginationAndRechercheInit(req, Organes);


  try {
    const organeRepository = myDataSource.getRepository(Organes);
    const organes = await organeRepository.find({
      relations: {
        postes: {
          arrondissement: true,
        },
      },
      order: {
        id: "ASC",
        postes: {
          numeroOrdre: "ASC",
        },
      },
    });

    return success(
      res,
      200,
      organes,
      "Liste des organes et postes récupérée avec succès."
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

export const getOrganeWithPostesById = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id) {
    return generateServerErrorCode(
      res,
      400,
      "ID manquant",
      "L'ID de l'organe est requis."
    );
  }

  try {
    const organeRepository = myDataSource.getRepository(Organes);

    // Recherche d’un seul organe avec ses postes
    const organe = await organeRepository.findOne({
      where: { id: Number(id) },
      relations: {
        postes: {
          arrondissement: true,
        },
      },
      order: {
        postes: {
          numeroOrdre: "ASC",
        },
      },
    });

    if (!organe) {
      return generateServerErrorCode(
        res,
        404,
        "Non trouvé",
        "Aucun organe trouvé avec cet ID."
      );
    }

    return success(res, 200, organe, "Organe et postes récupérés avec succès.");
  } catch (error) {
    console.error("Erreur lors de la récupération :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur serveur lors de la récupération de l'organe."
    );
  }
};

export const deleteOrgane = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return generateServerErrorCode(
      res,
      400,
      "ID invalide",
      "L'ID de l'organe doit être un nombre."
    );
  }

  try {
    const organeRepository = myDataSource.getRepository(Organes);

    // Récupérer l’organe avec les postes liés
    const organe = await organeRepository.findOne({
      where: { id },
      relations: ["postes"],
      withDeleted: false,
    });

    if (!organe) {
      return generateServerErrorCode(
        res,
        404,
        "Non trouvé",
        "Aucun organe trouvé avec cet ID."
      );
    }

    // 1. Soft delete des postes liés (soft remove)
    const posteRepository = myDataSource.getRepository(Postes);
    if (organe.postes && organe.postes.length > 0) {
      await posteRepository.softRemove(organe.postes);
    }

    // 2. Soft delete de l’organe
    await organeRepository.softRemove(organe);

    return success(
      res,
      200,
      null,
      "Organe et postes supprimés logiquement avec succès."
    );
  } catch (error) {
    console.error("Erreur lors de la suppression logique :", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur serveur lors de la suppression logique."
    );
  }
};

export const getOrganesWithPostes = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, startIndex, searchQueries } =
    paginationAndRechercheInit(req, Organes);

  try {
    const repo = myDataSource.getRepository(Organes);

    let reque = repo
      .createQueryBuilder("organe")
      .leftJoinAndSelect("organe.postes", "poste")
      .leftJoinAndSelect("poste.arrondissement", "arrondissement")
      .where("organe.deletedAt IS NULL");

    if (searchTerm && searchTerm.trim() !== "") {
      reque.andWhere(
        `(organe.nom LIKE :mot OR poste.nomPoste LIKE :mot)`,
        { mot: `%${searchTerm}%` }
      );
    }

    const totalElements = await reque.getCount();

    const data = await reque
      .orderBy("organe.id", "ASC")
      .skip(startIndex)
      .take(limit)
      .getMany();

    const totalPages = Math.ceil(totalElements / limit);

    return success(
      res,
      200,
      { data, totalPages, totalElements, limit },
      "La liste des organes a bien été récupérée."
    );
  } catch (error) {
    return generateServerErrorCode(
      res,
      500,
      error,
      "Erreur lors de la récupération des organes."
    );
  }
};

