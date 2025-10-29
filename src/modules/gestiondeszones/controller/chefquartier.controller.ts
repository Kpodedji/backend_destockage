import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { Membre } from "../../gestionmunicipalite/entity/membres";
import { Mandature } from "../../gestionmunicipalite/entity/mandature";
import { Quartier } from "../entity/Quartier";
import { Chefquartier } from "../entity/Chefquartier";

export const createChefQuartier= async  (req: Request, res: Response) =>{
     console.log("ssssssssssssssss", req.body);
    if (req["files"]) {
        for (let i in req["files"]) {
            req.body[i] = req["files"][i][0].originalname;
        }
    }
    console.log("Fichiers reçus", req["files"]);
  const {mandatureId, assignations}= req.body;
    if (!mandatureId || !assignations || assignations.length === 0) {
      return generateServerErrorCode(res, 400, "Requete invalide", "Aucune assignation trouvée");
    }
    console.log("Données reçues:", req.body);
    await myDataSource.manager.transaction(async (transactionalEntityManager) =>{
     const mandature = await transactionalEntityManager.findOne(Mandature, { where: { id: mandatureId } });
     if (!mandature) throw new Error("Mandature introuvable");

        const newAssociations: Chefquartier[]= [];
        for (const assign of assignations) {
          let membreId: number;
          if (assign.membre.id) {
            membreId= assign.membre.id;
            const membreExists = await transactionalEntityManager.findOne(Membre, { where: { id: membreId } });
            if (!membreExists) throw new Error(`Le membre avec l'id ${membreId} n'existe pas`);
            
          }else {
            const newMembre= new Membre();
            newMembre.nom= assign.membre.nom;
            newMembre.prenom= assign.membre.prenom;
            if (req["files"] && req["files"]["urlImage"]) {
            newMembre.urlImage = req["files"]["urlImage"][0].originalname;
          } else {
            newMembre.urlImage = assign.membre.urlImage ?? null;
          }
           const savedMembre = await transactionalEntityManager.save(newMembre);
           membreId = savedMembre.id;
          }

          const association= new Chefquartier();
          association.mandature= { id: mandatureId } as Mandature;
          association.quartier= { id: assign.quartierId} as Quartier;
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
        return generateServerErrorCode(res, 500, error, "Erreur lors de l'attribution des postes à la mandature");
    });
}