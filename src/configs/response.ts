import { ValidationError } from "class-validator";
import { NextFunction, Request, Response  } from "express";

export const generateServerErrorCode = (res, code, errors, message)=> {
    return res.status(code).json({code,message});
}

export const success = (res,code, data, message )=> {
    return res.status(code).json({ code,message,data });
}

// export const validateMessage = (errors:ValidationError[]) => {
//     var message = '';
//     errors.forEach(element => {
//         message = message + element.constraints.isNotEmpty +' ';
//     });
//     return message;
// }

export const validateMessage = (errors: ValidationError[]) => {
    let message = '';
    errors.forEach(element => {
        if (element.constraints) {
            // Récupérer tous les messages de contraintes, pas seulement isNotEmpty
            const constraintMessages = Object.values(element.constraints);
            message = message + constraintMessages.join(', ') + ' ';
        }
    });
    return message.trim(); // Enlever l'espace final
}

export function multerErrorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.log("multer error", err);
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ code:400,message: 'Le fichier dépasse la taille maximale autorisée qui est 2M' });
  }

  if (err?.code === 'UNSUPPORTED_FILE_TYPE') {
    return res.status(400).json({
      code:400,message: 'Type de fichier non supporté. Formats autorisés : jpg, jpeg, png, mp4, pdf, doc.',
    });
  }

   if (err?.code === 'ENOENT') {
    return res.status(400).json({code:400, message: 'Erreur de repertoire  ' + err.message });
  }

  // Pour toute autre erreur Multer
  if (err?.name === 'MulterError') {
    return res.status(400).json({code:400, message: 'Erreur lors du téléchargement du fichier : ' + err.message });
  }

  // Autres erreurs
  return res.status(500).json({ code:400, message: 'Une erreur inconnue est survenue lors de l\'upload.' });
}

