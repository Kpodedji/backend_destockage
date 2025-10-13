import * as express from "express";
import {
  getCategorie,
  getTopCategories,
  getParentCategories,
  getAllCategories,
} from "./gestiondesproduits/controller/categorie.controller";
import { getAllCategorie } from "./gestiondesproduits/controller/categorie.controller";
import {
  countProduits,
  getAllImageProduit,
  getAllMediaInProduit,
  getAllProduit,
  getBrands,
  getCollectionsBySlugs,
  getProductsByCategory,
  getProductsById,
  getProduit,
  getShopProduits,
  getSimilarProduct,
  MiseAjour,
} from "./gestiondesproduits/controller/produit.controller";
import { getAllCouleur } from "./gestiondesproduits/controller/couleur.controller";
import { getAllMarque } from "./gestiondesproduits/controller/marque.controller";
import { getAllModel } from "./gestiondesproduits/controller/model.controller";
import { getAllPoids } from "./gestiondesproduits/controller/poids.controller";
import { getAllTaille } from "./gestiondesproduits/controller/taille.controller";
import { getAllCollection } from "./gestiondesproduits/controller/collection.controller";
import {
  countVisiteur,
  getAllAlaUne,
  getNbVisiteurs,
} from "./gestiondesarticles/controller/alaUne.controller";
import {
  getAllArticle,
  getAllMediaInArticle,
  getArticle,
  getArticles,
  getTreeArticle,
  getAllArticleAlaUne,
  previewArticle,
  getAllMediaInArticlePreview,
} from "./gestiondesarticles/controller/article.controller";
import { getAproposByStatus } from "./gestiondesparametres/controller/apropos.controller";
import {
  getAllCategorieArticle,
  getAllCategorieArticleChild,
} from "./gestiondesarticles/controller/categorieArticle.controller";
import {
  getAllFaq,
  getAllFaqByCategorie,
  getFaqByCat,
  getFaqByTag,
  getFaqByTagOnly,
} from "./gestiondesfaqs/controller/faq.controller";
import { createContact } from "./gestiondescontactsSMS/controller/contact.controller";
import { getAllParametres } from "./gestiondesparametres/controller/parametre.controller";
import {
  getAllFaqTag,
  getAllTag,
} from "./gestiondesfaqs/controller/tag.controller";
import {
  getAllPays,
  getAllPaysTarif,
} from "./gestiondespays/controller/pays.controller";
import {
  getAllCommune,
  getAllCommune2,
} from "./gestiondeszones/controller/commune.controller";
import { getAdressesLivraisonByUser } from "./gestiondescommandes/controller/adresselivraison.controller";
import { createCommande } from "./gestiondescommandes/controller/commande.controller";
import { getAllModeLivraison } from "./gestiondescommandes/controller/modelivraison.controller";
import { getAllSuiviCommandeByCommandeRef } from "./gestiondescommandes/controller/suiviCommande.controller";
import { getDistanceByType } from "./gestiondespoids/controller/distance.controller";
import { montantEstimation } from "./gestiondespoids/controller/montant.controller";
import { getAllCategorieFaq } from "./gestiondesfaqs/controller/categorieFaq.controller";
import { getAllIntervallePoidsDistance } from "./gestiondespoids/controller/intervallePoids.controller";
import { verifyMailAdress } from "./gestiondesutilisateurs/controller/auth.controller";
import { createNewsletters } from "./gestiondesnewsletters/controller/newsletters.controller";
import { createContactUser, getAllContactsUser } from "./gestiondesutilisateurs/controller/contactUser.controller";

export const LibreRoutes = (router: express.Router) => {
  // categorie produit
  router.get("/api/categories", getAllCategorie);
  router.get("/api/categories/top", getTopCategories);
  router.get("/api/categories/parent", getParentCategories);
  router.get("/api/categories/nopage", getAllCategories);
  router.get("/api/categories/:id", getCategorie);

  // produit
  router.get("/api/produits", getAllProduit);
  router.get("/api/products", getShopProduits);
  router.get("/api/products/count", countProduits);
  router.get("/api/products/miseajour", MiseAjour);
  router.get("/api/products/collections", getCollectionsBySlugs);
  router.get("/api/brands", getBrands);
  router.get("/api/similar-product/:idProduit", getSimilarProduct);
  router.get("/api/product-categories", getProductsByCategory);
  router.get("/api/products/:id", getProductsById);
  router.get("/api/produits/:id", getProduit);
  router.get("/api/all/media/:cle/produit", getAllImageProduit);
  router.get("/api/produits/medias/:id", getAllMediaInProduit);

  //Couleur
  router.get("/api/couleurs", getAllCouleur);
  router.get("/api/marques", getAllMarque);

  router.get("/api/models", getAllModel);
  router.get("/api/poids", getAllPoids);
  router.get("/api/tailles", getAllTaille);
  router.get("/api/collections", getAllCollection);

  //##### REFONTE #####
  //AlaUne
  router.get("/api/alaUnes", getAllAlaUne);
  router.get("/api/distance/type/:id", getDistanceByType);
  router.post("/api/montantEstimations", montantEstimation);

  // router.post("/api/create/contact/user",createContactUser)
  // router.get("/api/create/contact/user",getAllContactsUser)

  //Articles
  router.get("/api/articles", getAllArticle);
  router.get("/api/tree/articles/:categorieId", getTreeArticle);
  router.get("/api/alaUne/articles/:categorieId", getAllArticleAlaUne);
  router.get("/api/actualite/articles/:categorieId", getArticles);
  router.get("/api/articles/medias/:id", getAllMediaInArticle);
  router.get("/api/articles/:id", getArticle);

  //Categorie Articles
  router.get("/api/categorieArticleChilds", getAllCategorieArticleChild);
  router.get("/api/categorieArticles", getAllCategorieArticle);
  router.get("/api/faqs/:categorieId", getAllFaqByCategorie);
  router.get("/api/tagforfaqs/:id", getFaqByTagOnly);
  router.get("/api/categories/faqs/:id", getFaqByCat);
  router.get("/api/tags/faqs/:id", getFaqByTag);
  router.get("/api/categorieFaqs", getAllCategorieFaq);
  router.get("/api/faqtags", getAllFaqTag);
  //A propos
  router.get("/api/apropos/statut/1", getAproposByStatus);

  //faq
  router.get("/api/faqs", getAllFaq);

  //tag
  router.get("/api/tags", getAllTag);

  //Contact
  router.post("/api/contacts", createContact);

  //Parametres
  router.get("/api/parametres", getAllParametres);

  //####
  //pays
  router.get("/api/pays", getAllPays);
  //commune
  router.get("/api/communes", getAllCommune);
  router.get("/api/communes2", getAllCommune2);
  //commande
  router.post("/api/commandes", createCommande);
  //Mode de livraison
  router.get("/api/modeslivraison", getAllModeLivraison);
  // suivi de commande
  router.get(
    "/api/suiviCommandes/traking/:ref",
    getAllSuiviCommandeByCommandeRef
  );

  router.get("/api/paystarif", getAllPaysTarif);

  router.get("/api/preview/article/:alias", previewArticle);
  router.get("/api/previewarticle/medias/:alias", getAllMediaInArticlePreview);

  router.post("/api/newsletters", createNewsletters);

  router.get(
    "/api/poidsDistanceMontants/:dtype/:ptype",
    getAllIntervallePoidsDistance
  );

  // nb visiteur
  router.post("/api/visitors", countVisiteur);
  router.get("/api/visiteurs", getNbVisiteurs);

  //verificatinon d'email
  router.get("/api/verify/mail/:token", verifyMailAdress);
};
