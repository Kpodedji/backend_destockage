import * as express from 'express';
import { createArticle,activerDesactiverAlaUne, createArticleTag, deleteArticle, deleteArticleTag, getAllArticle, getAllMediaInArticle, getAllMediaInArticlePreview, getArticle, getArticles, getTagsNotIn, getTreeArticle, previewArticle, switchArticle, updateArticle, getAllTags, incrementNbrUpload } from '../controller/article.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { listen } from '../../../configs/uploads';
import { deleteMedia } from '../controller/media.controller';
import { multerErrorHandler } from '../../../configs/response';

export  const articlesRoutes =  (router: express.Router) => {
  router.post('/api/articles', listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },{name:"autreFichier[]", maxCount: 1000000}]), createArticle,multerErrorHandler);
  // router.post('/api/articles',checkPermission('AddArticle'), listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },{name:"autreFichier[]", maxCount: 1000000}]), createArticle,multerErrorHandler);
  //router.get('/api/articles',checkPermission('ListArticle'), getAllArticle);
  //router.get('/api/tree/articles/:categorieId',checkPermission('ListTreeArticle'), getTreeArticle);
  router.post('/api/articles/tags/:id', createArticleTag);
  // checkPermission('DeleteMedia'),
  router.delete("/api/delete/:key/media",deleteMedia);
  // checkPermission('ListArticle'), 
  router.get('/api/articles',getAllArticle);
  // checkPermission('ListMediaInArticle'),
  router.get('/api/articles/medias/:id', getAllMediaInArticle);
  //router.get('/api/previewarticle/medias/:alias',checkPermission('ListMediaInArticlePreview'), getAllMediaInArticlePreview);
  // checkPermission('EditArticle'), 
  router.put('/api/articles/:id',listen.fields([{ name: 'urlImage', maxCount: 1 },{ name: 'icone', maxCount: 1 },{name:"autreFichier[]", maxCount: 1000000}]), updateArticle,multerErrorHandler);
  router.put('/api/alUne/articles/:id',activerDesactiverAlaUne);
  // checkPermission('SwitchArticle'), 
  router.put('/api/article/publie/:id',switchArticle);
// , checkPermission('ListArticleTagsNotIn')
  router.get('/api/resteante/tags/:articleId',getTagsNotIn);
  // ,checkPermission('ViewArticle')
  router.get('/api/articles/:id', getArticle);
  //router.get('/api/preview/article/:alias', checkPermission('PreviewArticle'), previewArticle);
  router.get('/api/preview/article/:alias', previewArticle);
  // ,checkPermission('DeleteArticle')
  router.delete('/api/articles/:id',deleteArticle);
  // ,checkPermission('DeleteArticleTag')
  router.delete('/api/articletag/:id', deleteArticleTag);
  router.get('/api/tags', getAllTags)
  router.put('/api/articles/:id/increment', incrementNbrUpload)
};