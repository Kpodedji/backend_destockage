import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { Request, Response } from "express";
import path from "path";
import fs from "fs";

import { ValidationError, validate } from "class-validator";
//import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";

import { Partenaires } from "../entity/Partenaires";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

export const createPartenaires = async (req: Request, res: Response) => {
  const partenaireRepo = myDataSource.getRepository(Partenaires);

  const { nom } = req.body;
  let urlImage: string | null = null;

  if (req["files"]) {
    if (req["files"]["urlImage"] && req["files"]["urlImage"][0]) {
      urlImage = req["files"]["urlImage"][0].filename;
    }
  }

  const partenaire = partenaireRepo.create({ nom, urlImage });
  const errors = await validate(partenaire);
  if (errors.length > 0) {
    const message = validateMessage(errors);
    return generateServerErrorCode(res, 400, errors, message);
  }
  await myDataSource
    .getRepository(Partenaires)
    .save(partenaire)
    .then((partenaire) => {
      const message = `Le partenaire  ${req.body.nom} a bien été créé.`;
      return success(res, 201, partenaire, message);
    })
    .catch((error) => {
      if (error instanceof ValidationError) {
        return generateServerErrorCode(
          res,
          400,
          error,
          "Ce partenaire existe déjà"
        );
      }
      if (error.code == "ER_DUP_ENTRY") {
        return generateServerErrorCode(
          res,
          400,
          error,
          "Ce partenaire existe déjà"
        );
      }
      const message = `Le partenaire n'a pas pu être ajouté. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const getAllPartenaires = async (req: Request, res: Response) => {
  try {
    const { searchTerm, searchQueries, limit, startIndex } =
      paginationAndRechercheInit(req, Partenaires);

    // const repo = myDataSource.getRepository(Partenaires);
    const reque = await myDataSource
      .getRepository(Partenaires)
      .createQueryBuilder("partenaire")
      .where("partenaire.deletedAt IS NULL");

    if (searchTerm) {
      reque.andWhere(
        new Brackets((qb) => {
          qb.where("LOWER(partenaire.nom) LIKE LOWER(:keyword)", {
            keyword: `%${searchTerm}%`,
          });
        })
      );
    }

    const partenaires = await reque.getMany();

    //Pagination manuelle sur l’ensemble des menus
    const totalElements = partenaires.length;
    const totalPages = Math.ceil(totalElements / limit);
    const data = partenaires.slice(startIndex, startIndex + limit);

    const message = "La liste des partenaires a bien été récupérée.";
    return success(
      res,
      200,
      { data, totalPages, totalElements, limit },
      message
    );
  } catch (error) {
    const message = `La liste des partenaires n'a pas pu être récupérée. Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const getPartenaire = async (req: Request, res: Response) => {
  await myDataSource
    .getRepository(Partenaires)
    .findOne({
      where: {
        id: parseInt(req.params.id),
      },
    })
    .then((partenaire) => {
      if (partenaire === null) {
        const message = `Le partenaire demandé n'existe pas.Réessayez avec un autre identifiant `;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      }
      const message = `Le partenaire a bien été trouvée`;
      return success(res, 200, partenaire, message);
    })
    .catch((error) => {
      const message = ` Le  partenaire n'a pas pu etre récupérée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

interface MulterRequest extends Request {
  files?: {
    [fieldname: string]: Express.Multer.File[];
  };
}
export const updatePartenaire = async (req: Request, res: Response) => {
  console.log("REQ.BODY:", req.body);
  console.log("REQ.FILES:", req.files);

  const partenaire = await myDataSource.getRepository(Partenaires).findOne({
    where: {
      id: parseInt(req.params.id),
    },
  });
  console.log("sdddd", partenaire);
  if (!partenaire) {
    return generateServerErrorCode(
      res,
      400,
      "L'id n'existe pas",
      "Cette partenaire est introuvable"
    );
  }
  if (req.files?.["urlImage"] && req.files["urlImage"][0]) {
    const imageFile = req.files["urlImage"][0];
    if (partenaire.urlImage) {
      const oldPath = path.join(
        process.cwd(),
        "uploads",
        "partenaires",
        partenaire.urlImage
      );
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    partenaire.urlImage = imageFile.filename;
  }
  myDataSource.getRepository(Partenaires).merge(partenaire, req.body);
  const errors = await validate(partenaire);
  if (errors.length > 0) {
    const message = validateMessage(errors);
    return generateServerErrorCode(res, 400, errors, message);
  }
  await myDataSource
    .getRepository(Partenaires)
    .save(partenaire)
    .then((partenaire) => {
      const message = `Le partenaire  ${partenaire.id} a bien été modifiée`;
      return success(res, 200, partenaire, message);
    })
    .catch((error) => {
      if (error instanceof ValidationError) {
        return generateServerErrorCode(
          res,
          400,
          error,
          "Ce partenaire ne peut etre modifié"
        );
      }
      if (error.code == "ER_DUP_ENTRY") {
        return generateServerErrorCode(
          res,
          400,
          error,
          "Cet partenaire existe déjà"
        );
      }
      const message = `Le partenaire n'a pas pu être modifié. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};

export const deletePartenaire = async (req: Request, res: Response) => {
  const partenaire = await myDataSource
    .getRepository(Partenaires)
    .findOne({
      where: {
        id: parseInt(req.params.id),
      },
    })
    .then((partenaire) => {
      if (partenaire === null) {
        const message = `Le partenaire demandée n'existe pas. Réessayez avec un autre identifiant.`;
        return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
      } else {
        myDataSource
          .getRepository(Partenaires)
          .softRemove(partenaire)
          .then((_) => {
            const message = `Le partenaire avec l'identifiant n°${partenaire.id} a bien été supprimé`;
            return success(res, 200, partenaire, message);
          });
      }
    })
    .catch((error) => {
      const message = `Le partenaire n'a pas pu être supprimée. Réessayez dans quelques instants.`;
      return generateServerErrorCode(res, 500, error, message);
    });
};
