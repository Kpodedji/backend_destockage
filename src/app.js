"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const cors = require("cors");
// import * as express from "express";
const express = require("express");
require("dotenv/config");
require("dotenv").config();
const data_source_1 = require("./configs/data-source");
const auth_route_1 = require("./modules/gestiondesutilisateurs/route/auth.route");
const permission_route_1 = require("./modules/gestiondesutilisateurs/route/permission.route");
const salle_route_1 = require("./modules/gestiodesSalles/route/salle.route");
const reservation_route_1 = require("./modules/gestiondesReservations/route/reservation.route");
const equipement_route_1 = require("./modules/gestiondesEquipements/route/equipement.route");
const user_route_1 = require("./modules/gestiondesutilisateurs/route/user.route");
const role_route_1 = require("./modules/gestiondesutilisateurs/route/role.route");
const niveau_routes_1 = require("./modules/gestionNiveau/route/niveau.routes");
const ia_routes_1 = require("./modules/gestionChatbotassistan/route/ia.routes");
if (process.env.NODE_ENV !== "prod") {
    //console.log(process.env.NODE_ENV)
}
//Initialisation et connection de la base de donnée
data_source_1.myDataSource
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
app.use(cors({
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
}));
app.options("*", cors());
//gestion des fichier static
app.use("/uploads", express.static("uploads"));
app.use("/uploads/membres", express.static("../uploads/membres"));
app.use("/uploads/partenaires", express.static("../uploads/partenaires"));
// LibreRoutes(app);
// authentication(app);
(0, salle_route_1.salleRoute)(app);
(0, reservation_route_1.ReservationRoute)(app);
(0, equipement_route_1.EquipementRoute)(app);
(0, user_route_1.UserRoute)(app);
(0, role_route_1.rolesRoutes)(app);
(0, auth_route_1.authentication)(app);
(0, permission_route_1.permissionsRoutes)(app);
(0, niveau_routes_1.niveauRoutes)(app);
(0, ia_routes_1.iaRoutes)(app);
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
    const message = "Le projet a bien démarré mais impossible de trouver la ressource demandée! Vous pouvez essayer une autre URL.";
    res.status(404).json({ message });
});
// start express server
app.listen(process.env.PORT_SERVER);
