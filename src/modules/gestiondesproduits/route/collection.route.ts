import * as express from 'express';
import { createCollection, createCollectionProduit, deleteCollection, deleteCollectionProduit, getAllCollection, getCollection, getProduitsNotIn, updateCollection } from '../controller/collection.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const collectionsRoutes =  (router: express.Router) => {
  router.post('/api/collections',checkPermission('AddCollection'), createCollection);
  // router.get('/api/collections',checkPermission('ListCollection'), getAllCollection);
  router.get('/api/collections/:id', checkPermission('ViewCollection'),getCollection);
  router.get('/api/resteante/produitcollections/:collectionId', checkPermission('ViewCollectionProduitsNotIn'),getProduitsNotIn);
  router.post('/api/collections/produits/:id',checkPermission('AddCollectionProduit'), createCollectionProduit);
  router.delete('/api/collectionproduit/:collectionId/:produitId',checkPermission('DeleteCollectionProduit'),deleteCollectionProduit);
  router.delete('/api/collections/:id',checkPermission('DeleteCollection'),deleteCollection);
  router.put('/api/collections/:id',checkPermission('EditCollection'), updateCollection);
};