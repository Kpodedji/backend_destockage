import * as express from 'express';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { createChefQuartier } from '../controller/chefquartier.controller';
import { multerErrorHandler } from '../../../configs/response';
import { listen, membreListen} from '../../../configs/uploads';


export const chefquartierRoute=( router: express.Router) =>{
     router.post('/api/chefquartiermembre',
           uploadSupportFiles,
           createChefQuartier, 
           multerErrorHandler
          );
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
        if (assign.membre?.id == null && assign.quartierId) {
          const expectedFieldName = `image_${assign.quartierId}`;
          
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
