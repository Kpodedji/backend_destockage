import { Router } from "express";
import { createParametre, deleteParametre, getAllParametres, getParametre, updateParametre } from "../controller/parametre.controller";
import { checkPermission } from "../../../middlewares/auth.middleware";
//import { checkPermission } from "../../../middlewares/auth.middleware";

export const parametresRoutes = (router) => {
    //  checkPermission('AddParametre'), 
    router.post('/api/parametres',createParametre);
    router.get('/api/parametres',  getAllParametres);
    // checkPermission('ListParametre'),
    router.get('/api/parametres/:id', getParametre);
    //  checkPermission('ViewParametre'),
    router.delete('/api/parametres/:id', deleteParametre);
    // checkPermission('DeleteParametre'), 
    router.put('/api/parametres/:id',  updateParametre);
    // checkPermission('EditParametre'),
}