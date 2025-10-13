import * as express from "express";
import {
  getAllPays,
  getAllPaysTarif,
  getPays,
  updatePays,
} from "../controller/pays.controller";
import { checkPermission } from "../../../middlewares/auth.middleware";

export const paysRoutes = (router: express.Router) => {
  //router.post('/api/pays',createPays);
  router.get("/api/pays", checkPermission("ListPays"), getAllPays);
  //router.get('/api/paystarif', getAllPaysTarif);
  router.get("/api/pays/:id", checkPermission("ViewPays"), getPays);
  //router.delete('/api/pays/:id',deleteNewsletters);
  router.put("/api/pays/:id", checkPermission("EditPays"), updatePays);
};
