import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Mandature } from "../entity/mandature";
import { Postes } from "../entity/Postes";
import { Membre } from "../entity/membres";
import { PostMembreMandature } from "../entity/postemembremandature";

export const assignPosteToMandature = async (req: Request, res: Response) => {
  let { mandatureId, assignations } = req.body;
  if (!mandatureId || !assignations) {
    return generateServerErrorCode(res, 400, "Requête invalide", "mandatureId et assignations sont requis");
  }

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

  await myDataSource.manager.transaction(async (transactionalEntityManager) => {
    const mandature = await transactionalEntityManager.findOne(Mandature, { where: { id: mandatureId } });
    if (!mandature) throw new Error("Mandature introuvable");

    const newAssociations: PostMembreMandature[] = [];
    for (const assign of assignations) {
      let membreId: number;
      if (assign.membre.id) {
        //Si le membre existe déjà
        membreId = assign.membre.id;
        const membreExists = await transactionalEntityManager.findOne(Membre, { where: { id: membreId } });
        if (!membreExists) throw new Error(`Le membre avec l'id ${membreId} n'existe pas`);
      } else {
        //Si c'est un nouveau membre
        console.log(`🆕 Création d'un nouveau membre pour le poste ${assign.posteId}`);
        const newMembre = new Membre();
        newMembre.nom = assign.membre.nom;
        newMembre.prenom = assign.membre.prenom;
        // Gestion de l'image selon le type de requête
        let imageFileName = null;
        // 1. Vérifier si on a des fichiers uploadés via multer (multipart)
        if (req["files"] && req["files"][`image_${assign.posteId}`]) {
          const uploadedFile = req["files"][`image_${assign.posteId}`][0];
          imageFileName = uploadedFile.originalname;
          console.log(`📎 Fichier multer trouvé pour poste ${assign.posteId}:`, imageFileName);
        }
        // 3. Vérifier si urlImage est fourni dans assign.membre
        newMembre.urlImage = imageFileName;
        console.log(`💾 Sauvegarde membre avec image:`, imageFileName || 'AUCUNE');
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
      return generateServerErrorCode(res, 500, error, "Erreur lors de l'attribution des postes à la mandature");
    });
};



