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
import { Menu } from "../entity/Menu";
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

export const createMenu = async (req: Request, res: Response) => {
  try {
    console.log(" Corps reçu :", req.body);

    const { titre, lien, position, menu_parent_id, categorie_ids } = req.body;

    // Gestion des fichiers reçus
    let image: string | null = null;
    let icone: string | null = null;

    if (req["files"]) {
      if (req["files"]["image"] && req["files"]["image"][0]) {
        image = req["files"]["image"][0].filename;
      }
      if (req["files"]["icone"] && req["files"]["icone"][0]) {
        icone = req["files"]["icone"][0].filename;
      }
    }

    const result = await myDataSource.transaction(
      async (transactionalEntityManager) => {
        const menuRepo = transactionalEntityManager.getRepository(Menu);
        const categorieRepo =
          transactionalEntityManager.getRepository(CategorieArticle);

        //  Création du menu
        const menu = menuRepo.create({
          titre,
          lien,
          position,
          icone,
          image,
        });

        //  Gestion du menu parent (s’il y en a un)
        if (menu_parent_id) {
          const parent = await menuRepo.findOne({
            where: { id: Number(menu_parent_id) },
          });
          if (!parent) {
            throw new Error("Le menu parent sélectionné n'existe pas.");
          }
          menu.menu = parent;
        }

        //  Gestion des catégories
        if (categorie_ids && Array.isArray(categorie_ids)) {
          const categories = await categorieRepo.findBy({
            id: In(categorie_ids.map(Number)),
          });
          if (categories.length === 0) {
            throw new Error("Aucune catégorie valide trouvée.");
          }
          menu.categorieArticles = categories;
        }

        //  Validation des champs du menu
        const errors = await validate(menu);
        if (errors.length > 0) {
          throw new Error(validateMessage(errors));
        }

        // Sauvegarde
        const savedMenu = await menuRepo.save(menu);
        return savedMenu;
      }
    );

    return success(
      res,
      201,
      result,
      `Menu "${result.titre}" créé avec succès.`
    );
  } catch (error: any) {
    console.error(" Erreur transaction:", error);
    if (error.code === "ER_DUP_ENTRY") {
      return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
    }
    return generateServerErrorCode(
      res,
      500,
      error,
      error.message || "Erreur serveur"
    );
  }
};
// export const getAllMenu= async (req: Request, res: Response) => {
//     const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Menu);
//     let reque = await myDataSource.getRepository(Menu)
//     .createQueryBuilder('menu')
//     .leftJoinAndSelect('menu.menus', 'subMenu')
//     .orderBy('menu.position', 'ASC')
//     .addOrderBy('subMenu.position', 'ASC')
//     .where("menu.deletedAt IS NULL")
//     .andWhere('menu.menu IS NULL')
//     if (searchQueries.length > 0) {
//         reque.andWhere(new Brackets(qb => {
//             qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
//         }));
//     }
//     reque.skip(startIndex)
//     .take(limit)
//     .getManyAndCount()
//     .then(([data, totalElements]) => {
//         const message = 'La liste des menus a bien été récupéré.';
//         const totalPages = Math.ceil(totalElements / limit);
//         return success(res,200,{data, totalPages, totalElements, limit}, message);
//     }).catch(error => {
//         const message = `La liste des menus n'a pas pu être récupéré. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

// export const getAllMenu = async (req: Request, res: Response) => {
//   const { page, limit, searchTerm, searchQueries, startIndex } =
//     paginationAndRechercheInit(req, Menu);

//   try {
//     const reque = myDataSource
//       .getRepository(Menu)
//       .createQueryBuilder("menu")
//       .leftJoinAndSelect("menu.menus", "subMenu")
//       .leftJoinAndSelect("menu.menu", "parentMenu")
//       .orderBy("menu.position", "ASC")
//       .addOrderBy("subMenu.position", "ASC")
//       .where("menu.deletedAt IS NULL")
//       .andWhere("menu.menu IS NULL");

//     if (searchQueries.length > 0) {
//       reque.andWhere(
//         new Brackets((qb) => {
//           qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
//         })
//       );
//     }

//     // Pagination
//     reque.skip(startIndex).take(limit);

//     const [data, totalMenusParents] = await reque.getManyAndCount();

//     // ⚙️ Calcul du vrai total = parents + sous-menus
//     const totalElements = data.reduce(
//       (acc, menu) => acc + 1 + (menu.menus ? menu.menus.length : 0),
//       0
//     );

//     const totalPages = Math.ceil(totalElements / limit);

//     const message = "La liste des menus a bien été récupérée.";
//     return success(res, 200, { data, totalPages, totalElements, limit }, message);
//   } catch (error) {
//     const message = `La liste des menus n'a pas pu être récupérée. Réessayez dans quelques instants.`;
//     return generateServerErrorCode(res, 500, error, message);
//   }
// };

export const getAllMenus = async (req: Request, res: Response) => {
  const { page, limit, searchTerm, searchQueries, startIndex } =
    paginationAndRechercheInit(req, Menu);

  try {
    //on récupère TOUS les menus (parents + enfants)
    const reque = myDataSource
      .getRepository(Menu)
      .createQueryBuilder("menu")
      .leftJoinAndSelect("menu.menus", "subMenu")
      .leftJoinAndSelect("menu.menu", "parentMenu")
      .orderBy("menu.id", "ASC")
      .addOrderBy("subMenu.position", "ASC")
      .where("menu.deletedAt IS NULL");

    //Filtrage recherche
    if (searchQueries.length > 0) {
      reque.andWhere(
        new Brackets((qb) => {
          qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
        })
      );
    }

    //Exécution : on récupère tout (sans pagination pour bien compter)
    const allMenus = await reque.getMany();

    //Supprimer les doublons possibles dus au leftJoin
    const uniqueMenus = allMenus.filter(
      (menu, index, self) => index === self.findIndex((m) => m.id === menu.id)
    );

    //Pagination manuelle sur l’ensemble des menus
    const totalElements = uniqueMenus.length;
    const totalPages = Math.ceil(totalElements / limit);
    const data = uniqueMenus.slice(startIndex, startIndex + limit);

    //Réponse finale
    const message = "La liste des menus a bien été récupérée.";
    return success(res, 200, { data, totalPages, totalElements, limit }, message);
  } catch (error) {
    const message = `La liste des menus n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const getAllMenu = async (req: Request, res: Response) => {
  const { searchTerm, searchQueries } = paginationAndRechercheInit(req, Menu);
 
  const reque = await myDataSource
    .getRepository(Menu)
    .createQueryBuilder("menu")
    .leftJoinAndSelect("menu.menus", "subMenu")
    .leftJoinAndSelect("menu.menu", "parentMenu")
    .orderBy("menu.position", "ASC")
    .addOrderBy("subMenu.position", "ASC")
    .where("menu.deletedAt IS NULL")
    .andWhere("menu.menu IS NULL");
 
 
  if (searchQueries.length > 0) {
    reque.andWhere(
      new Brackets((qb) => {
        qb.where(searchQueries.join(" OR "), { keyword: `%${searchTerm}%` });
      })
    );
  }
 
  reque
    .getMany()
    .then((data) => {
      const message = "La liste des menus a bien été récupérée.";
      return success(res, 200, { data }, message);
    })
    .catch((error) => {
      const message = `La liste des menus n'a pas pu être récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};
 


export const getMenu = async (req: Request, res: Response) => {
  await myDataSource
    .getRepository(Menu)
    .findOne({
      where: {
        id: parseInt(req.params.id),
      },
      relations: {
        categorieArticles: true,
        menu: true,
        
      },
    })
    .then((menu) => {
      if (menu === null) {
        const message = `Le menu demandée n'existe pas. Réessayez avec un autre identifiant`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }
      const image = menu.image || menu.menu?.image || null;
      menu.image = image;
      const message = `La menu a bien été trouvée.`;
      return success(res, 200, menu, message);
    })
    .catch((error) => {
      const message = ` Le menu n'a pas pu etre récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const getSousMenu = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.menuId);

    // if (isNaN(id)) {
    //   const message = "L'identifiant du menu est invalide.";
    //   return generateServerErrorCode(res, 400, "ID invalide", message);
    // }

    const menu = await myDataSource.getRepository(Menu).findOne({
      where: { id },
      relations: {
        categorieArticles: true, 
        menus: true, 
      },
    });

    if (!menu) {
      const message = `Le menu demandé n'existe pas. Réessayez avec un autre identifiant.`;
      return generateServerErrorCode(res, 404, "L'id n'existe pas", message);
    }

    const message = `Le menu a bien été trouvé.`;
    return success(res, 200, menu, message);

  } catch (error) {
    const message = `Le menu n'a pas pu être récupéré. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};


interface MulterRequest extends Request {
  files?: {
    [fieldname: string]: Express.Multer.File[];
  };
}

export const updateMenu = async (req: MulterRequest, res: Response) => {
  const id = parseInt(req.params.id);
  try {
    const menuRepo = myDataSource.getRepository(Menu);
    const categorieRepo = myDataSource.getRepository(CategorieArticle);

    // Récupérer le menu existant
    const menu = await menuRepo.findOne({
      where: { id },
      relations: ["categorieArticles", "menu"],
    });

    if (!menu) {
      return generateServerErrorCode(
        res,
        404,
        null,
        "Le menu spécifié n'existe pas."
      );
    }

    console.log("req.body:", req.body);
    console.log("req.files:", req.files);

    // Champs simples
    const { titre, lien, position, menu_parent_id, categorie_ids } = req.body;

    if (titre) menu.titre = titre;
    if (lien) menu.lien = lien;
    if (position) menu.position = position;

    // Menu parent
    if (menu_parent_id && menu_parent_id !== "null") {
      const parent = await menuRepo.findOne({
        where: { id: parseInt(menu_parent_id) },
      });
      if (!parent) {
        return generateServerErrorCode(
          res,
          400,
          null,
          "Le menu parent sélectionné n'existe pas."
        );
      }
      menu.menu = parent;
    } else {
      menu.menu = null;
    }

    // Catégories
    let categorieIdsArray: number[] = [];
    if (categorie_ids) {
      if (Array.isArray(categorie_ids)) {
        categorieIdsArray = categorie_ids.map((id: string) => parseInt(id));
      } else {
        categorieIdsArray = [parseInt(categorie_ids)];
      }
      const categories = await categorieRepo.findBy({
        id: In(categorieIdsArray),
      });
      menu.categorieArticles = categories;
    } else {
      menu.categorieArticles = [];
    }

    // Image principale
    if (req.files?.["image"] && req.files["image"][0]) {
      const imageFile = req.files["image"][0];
      if (menu.image) {
        const oldPath = path.join(
          process.cwd(),
          "uploads",
          "menus",
          menu.image
        );
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      menu.image = imageFile.filename;
    }

    // Icône
    if (req.files?.["icone"] && req.files["icone"][0]) {
      const iconeFile = req.files["icone"][0];
      if (menu.icone) {
        const oldPath = path.join(
          process.cwd(),
          "uploads",
          "menus",
          menu.icone
        );
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      menu.icone = iconeFile.filename;
    }

    // Validation
    const errors = await validate(menu);
    if (errors.length > 0) {
      return generateServerErrorCode(res, 400, errors, validateMessage(errors));
    }

    // Sauvegarde
    const updatedMenu = await menuRepo.save(menu);

    return success(
      res,
      200,
      updatedMenu,
      `Le menu "${menu.titre}" a été mis à jour avec succès.`
    );
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour du menu:", error);
    return generateServerErrorCode(
      res,
      500,
      error,
      error.message || "Erreur serveur"
    );
  }
};

export const deleteMenu = async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);

  try {
    const menuRepo = myDataSource.getRepository(Menu);

    // 1️Récupérer le menu avec ses sous-menus et catégories
    const menu = await menuRepo.findOne({
      where: { id },
      relations: ["menus", "categorieArticles"],
    });

    if (!menu) {
      const message = `Le menu demandé n'existe pas.`;
      return generateServerErrorCode(res, 404, "Not Found", message);
    }

    // 2Supprimer le menu et tous ses sous-menus (cascade activé)
    await menuRepo.softRemove(menu); // ou softRemove(menu) si tu veux une suppression logique

    // 3️Retour succès
    return success(
      res,
      200,
      null,
      `Le menu "${menu.titre}" et ses sous-menus ont été supprimés avec succès.`
    );
  } catch (error: any) {
    console.error("Erreur lors de la suppression du menu:", error);
    const message = `Le menu n'a pas pu être supprimé. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const getAllSousMenus = async (req: Request, res: Response) => {
  try {
    const menuRepo = myDataSource.getRepository(Menu);
    const sousMenus = await menuRepo.find({
      where: { menu: Not(IsNull()) }, // Tous les menus AVEC parent
      order: { position: "ASC" },
    });

    return success(res, 200, sousMenus, "Tous les sous-menus récupérés");
  } catch (error: any) {
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
  }
};

export const getArticlesByMenuId = async (req: Request, res: Response) => {
  const menuId = parseInt(req.params.id);

  if (isNaN(menuId)) {
    return res.status(400).json({
      success: false,
      message: "L'ID du menu doit être un nombre valide.",
    });
  }

  try {
    const menuRepo = myDataSource.getRepository(Menu);
    const categorieRepo = myDataSource.getRepository(CategorieArticle);
    const articleRepo = myDataSource.getRepository(Article);

    // 1️⃣ Vérifier que le menu existe
    const menu = await menuRepo.findOne({
      where: { id: menuId, deletedAt: IsNull() },
    });

    if (!menu) {
      return res.status(404).json({
        success: false,
        message: `Aucun menu trouvé pour l'ID ${menuId}.`,
      });
    }

    // 2️⃣ Récupérer les catégories associées à ce menu
    const categories = await categorieRepo
      .createQueryBuilder("categorie")
      .innerJoin("categorie.menus", "menu")
      .where("menu.id = :menuId", { menuId })
      .andWhere("categorie.deletedAt IS NULL")
      .select(["categorie.id", "categorie.nom"])
      .getMany();

    if (categories.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Aucune catégorie liée à ce menu.",
        data: { menu, categories: [], articles: [] },
      });
    }

    const categorieIds = categories.map((cat) => cat.id);
    console.log("Catégories trouvées :", categorieIds);
    // 3️⃣ Récupérer les articles appartenant à ces catégories
    const articles = await articleRepo
      .createQueryBuilder("article")
      .leftJoinAndSelect("article.categorieArticle", "categorie")
      .where("article.categorieArticleId IN (:...categorieIds)", {
        categorieIds,
      })
      .andWhere("article.deletedAt IS NULL")
      .orderBy("article.datePublication", "DESC")
      .getMany();

    return res.status(200).json({
      success: true,
      message: `Articles du menu '${menu.titre}' récupérés avec succès.`,
      data: { menu, categories, articles },
    });
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des articles du menu :",
      error
    );
    return res.status(500).json({
      success: false,
      message: "Erreur serveur lors de la récupération des articles du menu.",
      error: error instanceof Error ? error.message : error,
    });
  }
};
