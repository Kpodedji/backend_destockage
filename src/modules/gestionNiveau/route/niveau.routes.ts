import { createNiveau, deleteNiveau, getAllNiveaux } from "../controller/niveau.controller";

export const niveauRoutes = (app: any) => {
  app.get("/api/niveaux", getAllNiveaux);
  app.post("/api/niveaux", createNiveau);
  app.delete("/api/niveaux/:id", deleteNiveau);
};