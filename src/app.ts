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
import { distancesRoutes } from "./modules/gestiondespoids/route/distance.route";
import { intervallePoidsRoutes } from "./modules/gestiondespoids/route/intervallePoids.route";
import { authentication } from "./modules/gestiondesutilisateurs/route/auth.route";
import { montantsRoutes } from "./modules/gestiondespoids/route/montant.route";
import { rolesRoutes } from "./modules/gestiondesutilisateurs/route/role.route";
import { userRoutes } from "./modules/gestiondesutilisateurs/route/user.route";
import { permissionsRoutes } from "./modules/gestiondesutilisateurs/route/permission.route";
import { journalRoutes } from "./modules/gestiondesutilisateurs/route/journal.route";
import { categoriesRoutes } from "./modules/gestiondesproduits/route/categorie.route";
import { couleursRoutes } from "./modules/gestiondesproduits/route/couleur.route";
import { marquesRoutes } from "./modules/gestiondesproduits/route/marque.route";
import { modelsRoutes } from "./modules/gestiondesproduits/route/model.route";
import { poidsRoutes } from "./modules/gestiondesproduits/route/poids.route";
import { taillesRoutes } from "./modules/gestiondesproduits/route/taille.route";
import { promotionsRoutes } from "./modules/gestiondesproduits/route/promotion.route";
import { contactsRoutes } from "./modules/gestiondescontactsSMS/route/contact.route";
import { alaUneRoutes } from "./modules/gestiondesarticles/route/aLaUne.route";
import { marchandsRoutes } from "./modules/gestiondesmarchands/routes/marchand.route";
import { secteurActivitesRoutes } from "./modules/gestiondesmarchands/routes/secteuractivite.route";
import { commandesRoutes } from "./modules/gestiondescommandes/routes/commande.route";
import { adressesLivraisonRoutes } from "./modules/gestiondescommandes/routes/adresselivraison.route";
import { clientsRoutes } from "./modules/gestiondescommandes/routes/client.route";
import { couponsRoutes } from "./modules/gestiondescommandes/routes/coupon.route";
import { modeslivraisonRoutes } from "./modules/gestiondescommandes/routes/modelivraison.route";
import { moyensPaiementRoutes } from "./modules/gestiondescommandes/routes/moyenpaiement.route";
import { produitsRoutes } from "./modules/gestiondesproduits/route/produit.route";
import { collectionsRoutes } from "./modules/gestiondesproduits/route/collection.route";
import { contratsRoutes } from "./modules/gestiondescontrats/route/contrat.route";
import { statutCommandesRoutes } from "./modules/gestiondescommandes/routes/statutCommande.route";
import { suiviCommandesRoutes } from "./modules/gestiondescommandes/routes/suiviCommande.route";
import { communesRoutes } from "./modules/gestiondeszones/route/commune.route";
import { infoFooterRoutes } from "./modules/gestiondescontactsSMS/route/infoFooter.route";
import { paiementsRoutes } from "./modules/gestiondescommandes/routes/paiement.route";
import { avisRoutes } from "./modules/gestiondesproduits/route/avis.route";
import { paysRoutes } from "./modules/gestiondespays/route/pays.route";
import { newslettersRoutes } from "./modules/gestiondesnewsletters/routes/newsletters.route";
import { isAuthenticatedOne } from "./middlewares/auth.middleware";
import { isAuthenticated } from "./middlewares/auth.middleware";
import { LibreRoutes } from "./modules/libresRoute";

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
app.use(express.json());

//gestion des cookie
app.use(cookieParser());
// app.use(cors({
//   origin: '*'
// }));

//Autoriser les entrés json
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//Gestion des cors
app.use(
  cors({
    origin: [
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

//Gestion des visiteurs
app.use(
  session({
    secret: "disnelkey",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 60000 },
  })
);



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
app.use(isAuthenticatedOne);

//categorie
categoriesRoutes(app);
//produit
produitsRoutes(app);
//Couleur
couleursRoutes(app);
//Marque
marquesRoutes(app);
//models
modelsRoutes(app);
//Poids
poidsRoutes(app);

//taille
taillesRoutes(app);

collectionsRoutes(app);
//Articles
articlesRoutes(app);
//CategorieArticle
categorieArticlesRoutes(app);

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

//distance
distancesRoutes(app);

//intervallePoids
intervallePoidsRoutes(app);

montantsRoutes(app);

rolesRoutes(app);

userRoutes(app);

permissionsRoutes(app);

journalRoutes(app);

//promotion
promotionsRoutes(app);

//contact
contactsRoutes(app);

//alaune
alaUneRoutes(app);

//marchand
marchandsRoutes(app);

//secteurActivite
secteurActivitesRoutes(app);

//commandes
commandesRoutes(app);

//paiement
paiementsRoutes(app);

//adresseLivraison
adressesLivraisonRoutes(app);

//client
clientsRoutes(app);

//coupon
couponsRoutes(app);

//modeLivraison
modeslivraisonRoutes(app);

//moyenPaiement
moyensPaiementRoutes(app);

//Pays
paysRoutes(app);

//newsletters
newslettersRoutes(app);

contratsRoutes(app);

statutCommandesRoutes(app);

suiviCommandesRoutes(app);

communesRoutes(app);

infoFooterRoutes(app);

avisRoutes(app);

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
