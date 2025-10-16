import * as express from 'express';
import { createTag, deleteTag, getAllFaqTag, getAllTag, getTag, updateTag } from '../controller/tag.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const tagsRoutes =  (router: express.Router) => {
  // checkPermission('AddTag'),
  router.post('/api/tags', createTag);
  // , checkPermission('ListTag')
  router.get('/api/tags',getAllTag);
  //router.get('/api/faqtags', checkPermission('ListFaqTag'),getAllFaqTag);
  // checkPermission('ViewTag'),
  router.get('/api/tags/:id', getTag);
  // checkPermission('DeleteTag'),
  router.delete('/api/tags/:id',deleteTag);
  // checkPermission('EditTag'),
  router.put('/api/tags/:id', updateTag);
};