import * as express from 'express';
import { checkPermission } from '../../../middlewares/auth.middleware';
import path from "path";
import multer from "multer";
import { getAllCommunes } from '../../gestiondeszones/controller/commune.controller';
import { createOrganisation, deleteOrganisation, getAllOrganisations, getAllOrganisationss, getAllSousOrganisations, getOrganisation, getSousOrganisation, updateOrganisation } from '../controller/Organisation.controller';
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/menus"); // chemin où tu veux stocker tes fichiers
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

const upload = multer({ storage });

export  const OrganisationRoutes =  (router: express.Router) => {
  router.post('/api/organisations', upload.fields([
    { name: "image", maxCount: 1 },
    { name: "icone", maxCount: 1 },
  ]),
  createOrganisation
);
  router.get('/api/organisations', getAllOrganisations);
  router.get('/api/sousorganisations', getAllSousOrganisations)
  router.get('/api/sousorganisation/:id', getSousOrganisation)
  router.delete('/api/organisation/:id', deleteOrganisation);
  router.get('/api/organisation/:id', getOrganisation),
  router.get('/api/organisationss',getAllOrganisationss)
  router.put(
  '/api/organisations/:organisationId',
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "icone", maxCount: 1 },
  ]),
  updateOrganisation
);

};