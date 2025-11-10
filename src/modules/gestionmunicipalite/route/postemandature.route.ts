import * as express from "express";
import { checkPermission } from "../../../middlewares/auth.middleware";
import { assignPosteToMandature, getAllPostMembreMandature } from "../controller/postemembremandature.controller";
import { multerErrorHandler } from "../../../configs/response";
import { listen, membreListen } from "../../../configs/uploads";
import { getPostMembreMandature } from "../controller/postemembremandature.controller";

export const PostMandatureMembreRoute = (router: express.Router) => {
  router.post(
    "/api/postmandaturembr",
    uploadSupportFiles,
    multerErrorHandler,
    assignPosteToMandature
  );
  router.get('/api/mandatures/:mandatureId',getPostMembreMandature);
  router.get('/api/pmm', getAllPostMembreMandature)
};
export const uploadSupportFiles = (req: any, res: any, next: any) => {
  const tempUploader = membreListen.any();
  tempUploader(req, res, (error: any) => {
    if (error) {
      console.error("❌ Erreur multer temporaire:", error);
      return res.status(400).json({ error: "File upload error", details: error.message });
    }
    // Maintenant qu'on a req.body, on peut traiter les assignations
    let assignations = req.body.assignations;
    if (typeof assignations === 'string') {
      try {
        assignations = JSON.parse(assignations);
      } catch (error) {
        return res.status(400).json({ error: "Invalid assignations format" });
      }
    }
    
    if (assignations && Array.isArray(assignations)) {
      // Réorganiser les fichiers selon les assignations
      const organizedFiles: any = {};
      
      assignations.forEach((assign: any, index: number) => {
        if (assign.membre?.id == null && assign.posteId) {
          const expectedFieldName = `image_${assign.posteId}`;
          
          // Chercher le fichier correspondant dans req.files
          if (req.files && Array.isArray(req.files)) {
            const foundFile = req.files.find((file: any) => file.fieldname === expectedFieldName);
            if (foundFile) {
              organizedFiles[expectedFieldName] = [foundFile];
            }
          }
        }
      });
      // Remplacer req.files par la version organisée
      req.files = organizedFiles;
      next();
    } else {
      next();
    }
  });
};
