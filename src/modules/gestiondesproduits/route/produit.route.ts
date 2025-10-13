import * as express from 'express';
import { createProduit, deleteProduit,getShopProduits,getAllImageProduit, getSimilarProduct,getAllProduit, getProduit, updateProduit, createProduitCategorie, getCategoriesNotIn, deleteProduitCategorie, getAllMediaInProduit, getCollectionsNotFor, deleteCollectionProduit, createProduitCollection, startProduitPromo, endProduitPromo, switchFeature, switchHot, getProductsByCategory, getProductsById, getBrands, countProduits, MiseAjour, getCollectionsBySlugs, switchProduit } from '../controller/produit.controller';
import { prduitListen } from '../../../configs/uploads';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { multerErrorHandler } from '../../../configs/response';

export  const produitsRoutes =  (router: express.Router) => {
  //listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },{name:"autreFichier[]", maxCount: 1000000}])
  router.post('/api/produits',prduitListen.fields([{ name: 'urlImage', maxCount: 1 },{name:"autreFichier[]", maxCount: 1000000}]), checkPermission('AddProduit'),createProduit,multerErrorHandler);
  //router.get('/api/produits', checkPermission('ListProduit'), getAllProduit);
 // router.get("/api/products",checkPermission('ListShopProduits'),getShopProduits)
  //router.get("/api/products/count",checkPermission('CountProduit'),countProduits)
  //router.get("/api/products/miseajour",checkPermission('EditProduit'),MiseAjour)
 // router.get("/api/products/collections",checkPermission('ListCollectionsBySlugs'),getCollectionsBySlugs)
  //router.get("/api/brands",checkPermission('ListBrands'),getBrands)
 // router.get("/api/similar-product/:idProduit",checkPermission('ListSimilarProduct'),getSimilarProduct)
  //router.get("/api/product-categories",checkPermission('ListProduit'),getProductsByCategory)
 // router.get("/api/products/:id",checkPermission('ListProductsById'),getProductsById)
  //router.get('/api/produits/:id',checkPermission('ViewProduit'), getProduit);
 // router.get('/api/all/media/:cle/produit',checkPermission('ListImageProduit'), getAllImageProduit);
  //router.get('/api/produits/medias/:id',checkPermission('ListMediaInProduit'), getAllMediaInProduit);
  router.post('/api/produits/categories/:produitId',checkPermission('AddProduitCategorie'), createProduitCategorie);
  router.get('/api/resteante/produitcategories/:produitId', checkPermission('ViewProduitCategoriesNotIn'),getCategoriesNotIn);
  router.post('/api/produits/collections/:id', checkPermission('AddProduitCollection'),createProduitCollection);
  router.get('/api/resteante/collectionproduits/:produitId', checkPermission('ListCollectionProduitNotFor'),getCollectionsNotFor);
  router.post('/api/startPromotions',checkPermission('StartProduitPromo'), startProduitPromo);
  router.post('/api/endPromotions', checkPermission('EndPromotion'),endProduitPromo);
  router.put('/api/produit/feature/:id',checkPermission('SwitchFeature'), switchFeature);
  router.put('/api/produit/hot/:id',checkPermission('SwitchHot'), switchHot);
  router.put('/api/produit/statut/:id',checkPermission('SwitchProduit'), switchProduit);
  router.delete('/api/collectionproduit/:collectionId/:produitId',checkPermission('DeleteCollectionProduit'),deleteCollectionProduit);
  router.delete('/api/produitcategorie/:produitId/:categorieId',checkPermission('DeleteProduitCategorie'),deleteProduitCategorie);
  router.put('/api/produits/:id',prduitListen.fields([{ name: 'urlImage', maxCount: 1 },{name:"autreFichier[]", maxCount: 1000000}]), checkPermission('UpdateProduit'),updateProduit,multerErrorHandler);
  router.delete('/api/produits/:id',checkPermission('DeleteProduit'),deleteProduit);
};