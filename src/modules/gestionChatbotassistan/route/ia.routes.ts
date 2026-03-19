import { chat  ,rapport} from "../controller/ia.controller";

export const iaRoutes = (app: any) => {
  app.post("/api/ia/chat", chat);
  app.post("/api/ia/rapport", rapport);  // ← nouvelle route
};

