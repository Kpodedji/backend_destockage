import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { Membre } from "../../gestionmunicipalite/entity/membres";
import { Mandature } from "../../gestionmunicipalite/entity/mandature";
import { Quartier } from "../entity/Quartier";
import { Chefquartier } from "../entity/Chefquartier";
import { Brackets } from "typeorm";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";


export const createChefQuartier= async  (req: Request, res: Response) =>{
    //  console.log("ssssssssssssssss", req.body);
 let {mandatureId, assignations}= req.body;
      if (!mandatureId || !assignations) {
      return generateServerErrorCode(res, 400, "Requete invalide", "Aucune assignation trouvée");
    }
    console.log("Données reçues:", req.body);
    // Parse assignations if it's a string
  if (typeof assignations === 'string') {
    try {
      assignations = JSON.parse(assignations);
    } catch (error) {
      console.error("Error parsing assignations:", error);
      return res.status(400).json({ error: "Invalid assignations format" });
    }
  }

  if (!Array.isArray(assignations) || assignations.length === 0) {
    return generateServerErrorCode(res, 400, "Requête invalide", "Aucune assignation valide trouvée");
  }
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
            //Si c'est un nouveau membre
        console.log(`🆕 Création d'un nouveau membre pour le poste ${assign.quartierId}`);
            const newMembre= new Membre();
            newMembre.nom= assign.membre.nom;
            newMembre.prenom= assign.membre.prenom;
           let imageFileName = null;
        // 1. Vérifier si on a des fichiers uploadés via multer (multipart)
         if (req["files"] && req["files"][`image_${assign.quartierId}`]) {
          const uploadedFile = req["files"][`image_${assign.quartierId}`][0];
          imageFileName = uploadedFile.originalname;
          console.log(`📎 Fichier multer trouvé pour poste ${assign.quartierId}:`, imageFileName);
        }
           // 3. Vérifier si urlImage est fourni dans assign.membre
        newMembre.urlImage = imageFileName;
        console.log(`💾 Sauvegarde membre avec image:`, imageFileName || 'AUCUNE');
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

