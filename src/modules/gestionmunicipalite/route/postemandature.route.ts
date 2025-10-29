import * as express from "express";
import { checkPermission } from "../../../middlewares/auth.middleware";
import { assignPosteToMandature } from "../controller/postemembremandature.controller";
import { multerErrorHandler } from "../../../configs/response";
import { listen, membreListen } from "../../../configs/uploads";

export const PostMandatureMembreRoute = (router: express.Router) => {
  router.post(
    "/api/postmandaturembr",
    uploadSupportFiles,
    assignPosteToMandature,
  );
};
export const uploadSupportFiles = (req: any, res: any, next: any) => {
  const fields = [];
  console.log("req.body.assignations", req.body.assignations);
  if (req.body.assignations) {
    req.body.assignations.forEach((poste) => {
      if (poste.membre.id) {
        //payload[`moduleFichier_${poste.posteId}`] = poste.membre.urlImage;
        fields.push({ name: `moduleFichier_${poste.posteId}`, maxCount: 1 });
      }
    });
    console.log("fields", fields);
    const uploader = membreListen.fields(fields);
    uploader(req, res, next);
  }
  next();
};
