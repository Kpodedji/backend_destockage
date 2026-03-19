import bodyParser = require("body-parser");
import cookieParser = require("cookie-parser");
import cors = require("cors");
import session from "express-session";

// import * as express from "express";
const express = require("express");
import "dotenv/config";

require("dotenv").config();  
import { myDataSource } from "./configs/data-source";

import { authentication } from "./modules/gestiondesutilisateurs/route/auth.route";
import { Role } from "./modules/gestiondesutilisateurs/entity/role.entity";
import { permissionsRoutes } from "./modules/gestiondesutilisateurs/route/permission.route";
import { journalRoutes } from "./modules/gestiondesutilisateurs/route/journal.route";
import { isAuthenticatedOne } from "./middlewares/auth.middleware";
import { salleRoute } from "./modules/gestiodesSalles/route/salle.route";
import { ReservationRoute } from "./modules/gestiondesReservations/route/reservation.route";
import { EquipementRoute } from "./modules/gestiondesEquipements/route/equipement.route";
import { UserRoute } from "./modules/gestiondesutilisateurs/route/user.route";
import { rolesRoutes } from "./modules/gestiondesutilisateurs/route/role.route";
import { niveauRoutes } from "./modules/gestionNiveau/route/niveau.routes";
import { iaRoutes } from "./modules/gestionChatbotassistan/route/ia.routes";





 
if (process.env.NODE_ENV !== "prod") {
  //console.log(process.env.NODE_ENV)
}

//Initialisation et connection de la base de donnée
myDataSource
.initialize()
.then(() => {
  //  console.log("Data Source has been initialized!")
})
.catch((err) => {
  console.error("Error during Data Source initialization:", err);
});

// create and setup express app
const app = express();
app.use(express.json({ limit: '50mb' }));
//gestion des cookie
app.use(cookieParser());
//Autoriser les entrés json
//app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

//Gestion des cors
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3006",
      "http://192.168.43.115:8080",
      "http://192.168.43.115:8080",
      "http://localhost:8082",
      "http://localhost:8083",
      "http://localhost:8080",
      "http://localhost:8081",
      "http://137.255.12.34:3006",
      "http://10.208.0.70:3006",
      "https://137.255.12.34:3006",
      "https://10.208.0.70:3006",
      "http://192.168.8.59:8081",
      "http://192.168.8.59:8080",
      "http://localhost:4002",
      "http://adminadjohoun.nostests.com",
      "http://mairieadjohoun.nostests.com",
      "http://apimairieadjohoun.romastechnologie.com",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin"],
    exposedHeaders: ["Content-Range", "X-Content-Range"],
    maxAge: 86400,
    preflightContinue: false,
    optionsSuccessStatus: 204
  })
);

app.options("*", cors());

//gestion des fichier static
app.use("/uploads", express.static("uploads"));
app.use("/uploads/membres", express.static("../uploads/membres"));
app.use("/uploads/partenaires", express.static("../uploads/partenaires"));


// LibreRoutes(app);

// authentication(app);

salleRoute(app);
ReservationRoute(app);
EquipementRoute(app);
UserRoute(app);
rolesRoutes(app);
authentication(app);
permissionsRoutes(app);
niveauRoutes(app);
iaRoutes(app);

//app.use(isAuthenticatedOne);*/


//Autorisation des entêtes
// app.use((req, res, next) => {
//   res.header("Access-Control-Allow-Origin", "*");
//   res.header(
//     "Access-Control-Allow-Headers",
//     "Origin, Content-Type, Accept, Authorization"
//   );
//   if (req.method === "OPTIONS") {
//     res.header("Access-Control-Allow-Methods", "PUT, POST, PATCH, DELETE, GET");
//     return res.status(200).json({});
//   }
//   next();
// });


// On gère les routes 404.
app.use(({ res }) => {
  const message =
    "Le projet a bien démarré mais impossible de trouver la ressource demandée! Vous pouvez essayer une autre URL.";
  res.status(404).json({ message });
});

// start express server
app.listen(process.env.PORT_SERVER);
