import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
//import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { In } from "typeorm";
import { Not, IsNull } from "typeorm";
import { Organisation } from "../entity/Organisation";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { CategorieArticle } from "../../gestiondesarticles/entity/CategorieArticle";
import path from "path";
import fs from "fs";
import { Article } from "../../gestiondesarticles/entity/Article";

// export const createMenu = async (req: Request, res: Response) => {
//   const menuRepo = myDataSource.getRepository(Menu);
//   const { titre, lien, icone, position, menus } = req.body;
//   const menu = menuRepo.create({
//     titre,
//     lien,
//     icone,
//     position,
//     menus: menus?.map((sm: any) => ({
//       titre: sm.titre,
//       lien: sm.lien,
//       position: sm.position,
//     })),
//   });
//   const errors = await validate(menu);
//   if (errors.length > 0) {
//     const message = validateMessage(errors);
//     return generateServerErrorCode(res, 400, errors, message);
//   }
//   await myDataSource
//     .getRepository(Menu)
//     .save(menu)
//     .then((menu) => {
//       const message = `Le menu  ${req.body.titre} a bien été créé.`;
//       return success(res, 201, menu, message);
//     })
//     .catch((error) => {
//       if (error instanceof ValidationError) {
//         return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
//       }
//       if (error.code == "ER_DUP_ENTRY") {
//         return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
//       }
//       const message = `Le menu n'a pas pu être ajouté. Réessayez dans quelques instants.`;
//       return generateServerErrorCode(res, 500, error, message);
//     });
// };
// export const createMenu = async (req: Request, res: Response) => {
//   const menuRepo = myDataSource.getRepository(Menu);
//   const categorieRepo = myDataSource.getRepository(CategorieArticle);

//   const { titre, lien,position, menu_parent_id,categorie_ids } = req.body;

//   const menu = menuRepo.create({
//     titre,
//     lien,
//     position,
//   });

//   //  Gestion du menu parent
//   // if (menu_parent_id) {
//   //   const parentMenu = await menuRepo.findOneBy({ id: menu_parent_id });
//   //   if (!parentMenu) {
//   //     return generateServerErrorCode(res, 400, null, "Menu parent introuvable");
//   //   }
//   //   menu.menu = parentMenu;
//   // }

//   //  Gestion des catégories associées (ManyToMany)
//   if (categorie_ids && Array.isArray(categorie_ids)) {
//     const categories = await categorieRepo.findBy({
//       id: In(categorie_ids)
//     });
//     if (categories.length === 0) {
//       return generateServerErrorCode(res, 400, null, "Aucune catégorie valide trouvée");
//     }
//     menu.categorieArticles = categories;
//   }

//   //  Validation des champs
//   const errors = await validate(menu);
//   if (errors.length > 0) {
//     return generateServerErrorCode(res, 400, errors, validateMessage(errors));
//   }

//   try {
//     const savedMenu = await menuRepo.save(menu);
//     return success(res, 201, savedMenu, `Menu "${titre}" créé avec succès`);
//   } catch (error: any) {
//     console.log("testttt",error);
//     if (error.code === "ER_DUP_ENTRY") {
//       return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
//     }
//     return generateServerErrorCode(res, 500, error, "Erreur serveur");
//   }
// };


export const createOrganisation = async (req: Request, res: Response) => {
  try {
    const {
      titre,
      description,
      urlImage,
      organisationId,
      categorieId
    } = req.body;

    // 🔒 Validations de base
    if (!titre || !description) {
      return generateServerErrorCode(
        res,
        400,
        "VALIDATION_ERROR",
        "Le titre et la description sont obligatoires"
      );
    }

    if (!categorieId) {
      return generateServerErrorCode(
        res,
        400,
        "VALIDATION_ERROR",
        "La catégorie d'article est obligatoire"
      );
    }

    const orgRepo = myDataSource.getRepository(Organisation);
    const categorieRepo = myDataSource.getRepository(CategorieArticle);

    // 🔎 Vérifier la catégorie
    const categorie = await categorieRepo.findOne({
      where: { id: Number(categorieId) }
    });

    if (!categorie) {
      return generateServerErrorCode(
        res,
        404,
        "NOT_FOUND",
        "Catégorie d'article introuvable"
      );
    }

    // 🔎 Vérifier l’organisation parente (si fournie)
    let parentOrganisation: Organisation | null = null;

    if (organisationId) {
      parentOrganisation = await orgRepo.findOne({
        where: { id: Number(organisationId) }
      });

      if (!parentOrganisation) {
        return generateServerErrorCode(
          res,
          404,
          "NOT_FOUND",
          "Organisation parente introuvable"
        );
      }
    }

    //  Création
    const organisation = orgRepo.create({
      titre,
      description,
      urlImage: urlImage ?? null,
      organisation: parentOrganisation ?? null,
      categorie
    });

    const savedOrganisation = await orgRepo.save(organisation);

    return success(
      res,
      201,
      savedOrganisation,
      "Organisation créée avec succès"
    );

  } catch (error) {
    console.error("Erreur createOrganisation:", error);
    return generateServerErrorCode(
      res,
      500,
      "SERVER_ERROR",
      "Erreur lors de la création de l'organisation"
    );
  }
};


export const getAllOrganisations = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, searchQueries, startIndex } =
    paginationAndRechercheInit(req, Organisation);

  try {
    // 🔎 Query principale : parents + enfants + catégorie
    const query = myDataSource
      .getRepository(Organisation)
      .createQueryBuilder("organisation")
      .leftJoinAndSelect("organisation.organisations", "subOrganisation")
      .leftJoinAndSelect("organisation.organisation", "parentOrganisation")
      .leftJoinAndSelect("organisation.categorie", "categorie")
      .where("organisation.deletedAt IS NULL")
      .orderBy("organisation.id", "ASC");

    // Recherche dynamique
    if (searchQueries.length > 0) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where(searchQueries.join(" OR "), {
            keyword: `%${searchTerm}%`,
          });
        })
      );
    }

    //  Exécution complète
    const allOrganisations = await query.getMany();

    // Suppression des doublons dus aux LEFT JOIN
    const uniqueOrganisations = allOrganisations.filter(
      (org, index, self) =>
        index === self.findIndex((o) => o.id === org.id)
    );

    // Pagination manuelle
    const totalElements = uniqueOrganisations.length;
    const totalPages = Math.ceil(totalElements / limit);
    const data = uniqueOrganisations.slice(startIndex, startIndex + limit);

    //  Réponse finale
    const message = "La liste des organisations a bien été récupérée.";
    return success(res, 200, {
      data,
      totalPages,
      totalElements,
      limit,
    }, message);

  } catch (error) {
    console.error("Erreur getAllOrganisations:", error);
    const message =
      "La liste des organisations n'a pas pu être récupérée. Réessayez plus tard.";
    return generateServerErrorCode(res, 500, error, message);
  }
};

// export const getAllMenu = async (req: Request, res: Response) => {
//   const { searchTerm, searchQueries } = paginationAndRechercheInit(req, Menu);
 
//   const reque = await myDataSource
//     .getRepository(Menu)
//     .createQueryBuilder("menu")
//     .leftJoinAndSelect("menu.menus", "subMenu")
//     .leftJoinAndSelect("menu.menu", "parentMenu")
//     .orderBy("menu.position", "ASC")
//     .addOrderBy("subMenu.position", "ASC")
//     .where("menu.deletedAt IS NULL")
//     .andWhere("menu.menu IS NULL");
 
 
//   if (searchQueries.length > 0) {
//     reque.andWhere(
//       new Brackets((qb) => {
//         qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
//       })
//     );
//   }
 
//   reque
//     .getMany()
//     .then((data) => {
//       const message = "La liste des menus a bien été récupérée.";
//       return success(res, 200, { data }, message);
//     })
//     .catch((error) => {
//       const message = `La liste des menus n'a pas pu être récupérée. Réessayez dans quelques instants.`;
//       return generateServerErrorCode(res, 500, error, message);
//     });
// };
 


export const getOrganisation = async (req: Request, res: Response) => {
  try {
    const organisation = await myDataSource
      .getRepository(Organisation)
      .findOne({
        where: {
          id: parseInt(req.params.id),
        },
        relations: {
          organisation: true, // organisation parent
          categorie: true,    // catégorie d'article
          organisations: true // organisations enfants (optionnel mais utile)
        },
      });

    if (organisation === null) {
      const message = `L'organisation demandée n'existe pas. Réessayez avec un autre identifiant.`;
      return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
    }

    //  héritage image (organisation → parent)
    organisation.urlImage =
      organisation.urlImage || organisation.organisation?.urlImage || null;

    const message = `L'organisation a bien été trouvée.`;
    return success(res, 200, organisation, message);

  } catch (error) {
    const message = `L'organisation n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const getSousOrganisation = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.organisationId);

    const organisation = await myDataSource.getRepository(Organisation).findOne({
      where: { id },
      relations: {
        categorie: true,        // catégorie d'article
        organisations: true,    // sous-organisations
      },
    });

    if (!organisation) {
      const message = `L'organisation demandée n'existe pas. Réessayez avec un autre identifiant.`;
      return generateServerErrorCode(res, 404, "L'id n'existe pas", message);
    }

    const message = `L'organisation a bien été trouvée.`;
    return success(res, 200, organisation, message);

  } catch (error) {
    const message = `L'organisation n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};


interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const updateOrganisation = async (req: MulterRequest, res: Response) => {
  try {
    const id = parseInt(req.params.organisationId);
    if (isNaN(id)) {
      return generateServerErrorCode(res, 400, "ID invalide", "L'identifiant de l'organisation est invalide.");
    }

    const { titre, description, categorieId, parentId } = req.body;

    const organisationRepo = myDataSource.getRepository(Organisation);
    const organisation = await organisationRepo.findOne({
      where: { id },
      relations: { categorie: true, organisation: true },
    });

    if (!organisation) {
      return generateServerErrorCode(res, 404, "Organisation introuvable", "Aucune organisation trouvée pour cet ID.");
    }

    // Mise à jour des champs texte
    if (titre) organisation.titre = titre;
    if (description) organisation.description = description;

    // Gestion de la catégorie
    if (categorieId) {
      organisation.categorie = { id: parseInt(categorieId) } as any;
    }

    // Gestion de l'organisation parente
    if (parentId) {
      organisation.organisation = { id: parseInt(parentId) } as any;
    }

    // Gestion de l'image
    if (req.file) {
      organisation.urlImage = req.file.filename;
    }

    const updated = await organisationRepo.save(organisation);

    return success(res, 200, updated, "Organisation mise à jour avec succès.");

  } catch (error) {
    console.error("Erreur updateOrganisation:", error);
    return generateServerErrorCode(res, 500, error, "Impossible de mettre à jour l'organisation.");
  }
};

export const deleteOrganisation = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  try {
    const orgRepo = myDataSource.getRepository(Organisation);

    //  Récupérer l'organisation avec ses enfants et sa catégorie
    const organisation = await orgRepo.findOne({
      where: { id },
      relations: ["organisations", "categorie"],
    });

    if (!organisation) {
      return generateServerErrorCode(
        res,
        404,
        "Not Found",
        "L'organisation demandée n'existe pas."
      );
    }

    // Supprimer l'organisation et ses sous-organisations (cascade activé)
    await orgRepo.softRemove(organisation);

    //  Retour succès
    return success(
      res,
      200,
      null,
      `L'organisation "${organisation.titre}" et ses sous-organisations ont été supprimées avec succès.`
    );

  } catch (error: any) {
    console.error("Erreur lors de la suppression de l'organisation:", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      "L'organisation n'a pas pu être supprimée. Réessayez dans quelques instants."
    );
  }
};

export const getAllSousOrganisations = async (req: Request, res: Response) => {
  try {
    const orgRepo = myDataSource.getRepository(Organisation);

    // Tous les organisations qui ont un parent (organisationId != null)
    const sousOrganisations = await orgRepo.find({
      where: { organisation: Not(IsNull()) }, 
      order: { id: "ASC" }, // tu peux remplacer par titre si tu veux trier par nom
      relations: ["organisation", "categorie"] // charger parent et catégorie
    });

    return success(res, 200, sousOrganisations, "Toutes les sous-organisations récupérées");
  } catch (error: any) {
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
  }
};
export const getAllOrganisationss = async (req: Request, res: Response) => {
  try {
    const organisations = await myDataSource
      .getRepository(Organisation)
      .createQueryBuilder("organisation")
      .leftJoinAndSelect("organisation.organisations", "subOrganisation")
      .leftJoinAndSelect("organisation.categorie", "categorie")
      .where("organisation.organisationId IS NULL") // ✅ SEULEMENT LES PARENTS
      .andWhere("organisation.deletedAt IS NULL")
      .orderBy("organisation.id", "ASC")
      .getMany();

    return success(
      res,
      200,
      organisations,
      "Liste des organisations parent récupérée"
    );

  } catch (error) {
    console.error("Erreur getAllOrganisations:", error);
    return generateServerErrorCode(
      res,
      500,
      "SERVER_ERROR",
      "Impossible de récupérer les organisations"
    );
  }
};

