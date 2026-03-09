import { Request, Response } from "express";
import { myDataSource } from "../../../configs/data-source";
import { Niveau } from "../entity/niveau.entity";
import { success, generateServerErrorCode } from "../../../configs/response";

export const getAllNiveaux = async (req: Request, res: Response) => {
  try {
    const niveaux = await myDataSource.getRepository(Niveau)
      .createQueryBuilder('niveau')
      .orderBy('niveau.ordre', 'ASC')
      .getMany();
    return success(res, 200, niveaux, "Liste des niveaux");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur de récupération");
  }
};

export const createNiveau = async (req: Request, res: Response) => {
  try {
    const { nom, ordre } = req.body;
    const repo = myDataSource.getRepository(Niveau);
    const niveau = repo.create({ nom, ordre });
    const saved = await repo.save(niveau);
    return success(res, 201, saved, "Niveau créé");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la création");
  }
};

export const deleteNiveau = async (req: Request, res: Response) => {
  try {
    const repo = myDataSource.getRepository(Niveau);
    const niveau = await repo.findOneBy({ id: +req.params.id });
    if (!niveau) return generateServerErrorCode(res, 404, null, "Niveau non trouvé");
    await repo.softRemove(niveau);
    return success(res, 200, null, "Niveau supprimé");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Erreur lors de la suppression");
  }
};