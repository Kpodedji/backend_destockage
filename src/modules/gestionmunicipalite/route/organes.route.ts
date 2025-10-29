import * as express from 'express';
import { createOrganeWithPostes, updateOrganeWithPostes, getOrganeWithPostesById,getOrganesWithPostes, deleteOrgane} from '../controller/organes.controller';
 
export  const OrganesRoutes =  (router: express.Router) => {
    router.post('/api/organe', createOrganeWithPostes);
    router.put('/api/organe/:id', updateOrganeWithPostes);  
    router.get("/api/organes", getOrganesWithPostes);        
    router.get("/api/organes/:id", getOrganeWithPostesById);  
    router.delete("/api/organes/:id", deleteOrgane);
    // router.get('/api/postes', getAllPostes)
 
};