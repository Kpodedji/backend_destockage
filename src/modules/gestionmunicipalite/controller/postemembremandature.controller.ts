import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Mandature } from "../entity/mandature";
import { Postes } from "../entity/Postes";
import { Membre } from "../entity/membres";
import { PostArticleMandature } from "../entity/postemembremandature";

export const assignPosteToMandature= async (req: Request, res: Response) =>{
    const {mandatureId, assignations}= req.body;

    if (!mandatureId || !assignations || assignations.length === 0) {
    return generateServerErrorCode(res, 400, "Requête invalide", "Aucune assignation trouvée");
  }
  console.log("Données reçues :", req.body);
  await myDataSource.manager.transaction(async (transactionalEntityManager) =>{
     const mandature = await transactionalEntityManager.findOne(Mandature, { where: { id: mandatureId } });
     if (!mandature) throw new Error("Mandature introuvable");

      const newAssociations: PostArticleMandature[] = [];
       for (const assign of assignations) {
       let membreId: number;

      if (assign.membre.id) {
        //Si le membre existe déjà
        membreId = assign.membre.id;
        const membreExists = await transactionalEntityManager.findOne(Membre, { where: { id: membreId } });
        if (!membreExists) throw new Error(`Le membre avec l'id ${membreId} n'existe pas`);
      } else {
        //Si c'est un nouveau membre 
        const newMembre = transactionalEntityManager.create(Membre, assign.membre);
        const savedMembre = await transactionalEntityManager.save(newMembre);
        membreId = savedMembre.id;
      }

      //On crée l'association
      const association = new PostArticleMandature();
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
        return generateServerErrorCode(res, 500, error, "Erreur lors de l'attribution des postes à la mandature");
    });
    };


 

