import * as express from 'express';
import { createSecteurActivite, deleteSecteurActivite, getAllSecteurActivite, getSecteurActivite, updateSecteurActivite } from '../controller/secteuractivite.controller';
import { checkPermission } from '../../../middlewares/auth.middleware';

export  const secteurActivitesRoutes =  (router: express.Router) => {
  router.post('/api/secteuractivites', checkPermission('AddSecteurActivite'),createSecteurActivite);
  router.get('/api/secteuractivites',checkPermission('ListSecteurActivite'), getAllSecteurActivite);
  router.get('/api/secteuractivites/:id',checkPermission('ViewSecteurActivite'), getSecteurActivite);
  router.delete('/api/secteuractivites/:id',checkPermission('DeleteSecteurActivite'),deleteSecteurActivite);
  router.put('/api/secteuractivites/:id',checkPermission('EditSecteurActivite'), updateSecteurActivite);
};