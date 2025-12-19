import bodyParser = require("body-parser");
import cookieParser = require("cookie-parser");
import cors = require("cors");
import session from "express-session";

// import * as express from "express";
const express = require("express");
import "dotenv/config";
import { myDataSource } from "./configs/data-source";
import { articlesRoutes } from "./modules/gestiondesarticles/route/article.route";
import { categorieArticlesRoutes } from "./modules/gestiondesarticles/route/categorieArticle.route";
import { typesMediasRoutes } from "./modules/gestiondesarticles/route/typeMedia.route";
import { categorieFaqsRoutes } from "./modules/gestiondesfaqs/route/categorieFaq.route";
import { faqsRoutes } from "./modules/gestiondesfaqs/route/faq.route";
import { tagsRoutes } from "./modules/gestiondesfaqs/route/tag.route";
import { aproposRoutes } from "./modules/gestiondesparametres/route/apropos.route";
import { categorieInfosRoutes } from "./modules/gestiondesparametres/route/categorieInfo.route";
import { parametresRoutes } from "./modules/gestiondesparametres/route/parametre.route";
import { authentication } from "./modules/gestiondesutilisateurs/route/auth.route";
import { rolesRoutes } from "./modules/gestiondesutilisateurs/route/role.route";
import { userRoutes } from "./modules/gestiondesutilisateurs/route/user.route";
import { permissionsRoutes } from "./modules/gestiondesutilisateurs/route/permission.route";
import { journalRoutes } from "./modules/gestiondesutilisateurs/route/journal.route";
import { paysRoutes } from "./modules/gestiondespays/route/pays.route";
import { isAuthenticatedOne } from "./middlewares/auth.middleware";
import { LibreRoutes } from "./modules/libresRoute";
import { MenuRoutes } from "./modules/gestiondesmenus/route/menu.route";
import { alaUneRoutes } from "./modules/gestiondesarticles/route/aLaUne.route";
import { PartenairesRoutes } from "./modules/gestiondespartenaires/route/partenaire.route";
import { MandatureRoutes } from "./modules/gestionmunicipalite/route/mandature.route";
import { MembreRoutes } from "./modules/gestionmunicipalite/route/membre.route";
import { PostMandatureMembreRoute } from "./modules/gestionmunicipalite/route/postemandature.route";
import { OrganesRoutes } from "./modules/gestionmunicipalite/route/organes.route";
import { chefquartierRoute } from "./modules/gestiondeszones/route/chefquartier.route";
import { arrondissementsRoutes } from "./modules/gestiondeszones/route/arrondissement.route";
import { ContactRoutes } from "./modules/gestiondescontacts/route/contact.route";
import contactRouter from './contact'
import { newslettersRoutes } from "./modules/gestiondesnewsletters/routes/newsletters.route";

require("dotenv").config();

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
// app.use(cors({
//   origin: "http://localhost:5173", // ton front Vue
//   credentials: true,
// }))
app.use(express.json({ limit: '50mb' }));

//gestion des cookie
app.use(cookieParser());
// app.use(cors({
//   origin: '*'
// }));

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
    ],
    credentials: true,
  })
);

//gestion des fichier static

app.use("/uploads", express.static("uploads"));
app.use("/uploads/membres", express.static("../uploads/membres"));
app.use("/uploads/partenaires", express.static("../uploads/partenaires"));

//Gestion des visiteurs
// app.use(
//   session({
//     secret: "disnelkey",
//     resave: false,
//     saveUninitialized: true,
//     cookie: { secure: false, maxAge: 60000 },
//   })
// );



// app.use((req, res, next) => {
//   if (req.session) {
//     console.log("Session exists:", req.session);
//     // Optionally, you can set a value in the session to test persistence
//     if (!req.session.isNew) {
//       console.log("Session is not new");
//     } else {
//       console.log("Session is new");
//     }
//   } else {
//     console.log("No session found");
//   }
//   next();
// });

LibreRoutes(app);

authentication(app);
//app.use(isAuthenticatedOne);*/


//Articles
articlesRoutes(app);
//CategorieArticle
categorieArticlesRoutes(app);

//AlaUne
alaUneRoutes(app);

//typeMedia
typesMediasRoutes(app);

//CategorieFaq
categorieFaqsRoutes(app);

//faq
faqsRoutes(app);

//tag
tagsRoutes(app);

//Apropos
aproposRoutes(app);

//CategorieInfo
categorieInfosRoutes(app);

//parametre
parametresRoutes(app);


rolesRoutes(app);

userRoutes(app);

permissionsRoutes(app);

journalRoutes(app);

//Pays
paysRoutes(app);

alaUneRoutes(app);

//Menu
MenuRoutes(app);
PartenairesRoutes(app);
MandatureRoutes(app);
PostMandatureMembreRoute(app);
MembreRoutes(app);
OrganesRoutes(app);
chefquartierRoute(app);
arrondissementsRoutes(app);
newslettersRoutes(app);


//Contact
ContactRoutes(app);


//Autorisation des entêtes
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, Content-Type, Accept, Authorization"
  );
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Methods", "PUT, POST, PATCH, DELETE, GET");
    return res.status(200).json({});
  }
  next();
});
// app.use("/api",MenuRoutes)
// app.use("/api",PartenairesRoutes)
// app.use("/api",MandatureRoutes)
// app.use("/api", PostMandatureMembreRoute)
// app.use("/api", MembreRoutes)

app.use('/contact', contactRouter);
/*
app.use('/api/generationdata', generedatas);
//auth
authentication(app);
//app.use(isAuthenticatedOne); 
//gestion des roles
rolesRoutes(app);
// journal connexion et operation
journalRoutes(app);
permissionsRoutes(app);
//gestions des utilisateurs
userRoutes(app);*/
// On gère les routes 404.
app.use(({ res }) => {
  const message =
    "Le projet a bien démarré mais impossible de trouver la ressource demandée! Vous pouvez essayer une autre URL.";
  res.status(404).json({ message });
});

// start express server
app.listen(process.env.PORT_SERVER);
