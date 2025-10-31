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

export const createMenu = async (req: Request, res: Response) => {
  const menuRepo = myDataSource.getRepository(Menu);
  const { titre, lien, icone, position, menu_parent_id } = req.body;

  const menu = menuRepo.create({
    titre,
    lien,
    icone,
    position,
  });

  // Assigner le parent
  if (menu_parent_id) {
    const parentMenu = await menuRepo.findOneBy({ id: menu_parent_id });
    if (!parentMenu) {
      return generateServerErrorCode(res, 400, null, "Menu parent introuvable");
    }
    menu.menu = parentMenu; // Relation ManyToOne
  }

  const errors = await validate(menu);
  if (errors.length > 0) {
    return generateServerErrorCode(res, 400, errors, validateMessage(errors));
  }

  try {
    const savedMenu = await menuRepo.save(menu);
    return success(res, 201, savedMenu, `Menu "${titre}" créé`);
  } catch (error: any) {
    console.error(error);
    if (error.code === "ER_DUP_ENTRY") {
      return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
    }
    return generateServerErrorCode(res, 500, error, "Erreur serveur");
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

export const getAllMenu = async (req: Request, res: Response) => {
  const { searchTerm, searchQueries } = paginationAndRechercheInit(req, Menu);

  const reque = await myDataSource
    .getRepository(Menu)
    .createQueryBuilder("menu")
    .leftJoinAndSelect("menu.menus", "subMenu")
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

export const getMenu= async (req: Request, res: Response) => {
    await myDataSource.getRepository(Menu).findOne({
        where: {
                id: parseInt(req.params.id),
            }
    }) .then(menu => {
        if(menu === null) {
            const message= `Le menu demandée n'existe pas. Réessayez avec un autre identifiant`
            return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `La menu a bien été trouvée.`
        return success(res,200, menu,message);
    }).catch(error => {
        const message= ` Le menu n'a pas pu etre récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const updateMenu = async (req: Request, res: Response) => {
  const menu = await myDataSource
    .getRepository(Menu)
    .findOneBy({ id: parseInt(req.params.id) });
  if (!menu) {
    return generateServerErrorCode(
      res,
      400,
      "L'id n'existe pas",
      "Ce menu existe déjà"
    );
  }
  myDataSource.getRepository(Menu).merge(menu, req.body);
  const errors = await validate(menu);
  if (errors.length > 0) {
    const message = validateMessage(errors);
    return generateServerErrorCode(res, 400, errors, message);
  }
  await myDataSource
    .getRepository(Menu)
    .save(menu)
    .then((menu) => {
      const message = `Le menu ${req.body.titre} a bien été modifié.`;
      return success(res, 200, menu, message);
    })
    .catch((error) => {
      if (error instanceof ValidationError) {
        return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
      }
      if (error.code == "ER_DUP_ENTRY") {
        return generateServerErrorCode(res, 400, error, "Ce menu existe déjà");
      }
      const message = `Le menu n'a pas pu être ajouté. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const deleteMenu = async (req: Request, res: Response) => {
  const resultat = await checkRelationsOneToMany(
    "CategorieInfo",
    parseInt(req.params.id)
  );
  await myDataSource
    .getRepository(Menu)
    .findOneBy({ id: parseInt(req.params.id) })
    .then((menu) => {
      if (menu === null) {
        const message = `Le menu demandée n'existe pas. Réessayez avec un autre identifiant.`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }
      if (resultat) {
        const message = `Ce menu d'abonné est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`;
        return generateServerErrorCode(
          res,
          400,
          "Ce menu d'abonné est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",
          message
        );
      } else {
        myDataSource
          .getRepository(Menu)
          .softRemove(menu)
          .then((menu) => {
            const message = `Le menu a bien été supprimé.`;
            return success(res, 200, menu, message);
          });
      }
    })
    .catch((error) => {
      const message = `Le menu n'a pas pu être supprimé. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

// controllers/menu.controller.ts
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