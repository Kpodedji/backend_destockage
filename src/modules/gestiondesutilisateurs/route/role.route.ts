// "use strict";
// Object.defineProperty(exports, "__esModule", { value: true });
// exports.rolesRoutes = void 0;
// var role_controller_1 = require("../controller/role.controller");
// var auth_middleware_1 = require("../../../middlewares/auth.middleware");
// var rolesRoutes = function (router) {
//     router.get('/api/roles', (0, auth_middleware_1.checkPermission)('ListRole'), role_controller_1.getAllRoles);
//     router.get('/api/roles/simple/:id', role_controller_1.getSimpleRole);
//     router.get('/api/roles/:id', (0, auth_middleware_1.checkPermission)('ViewRole'), role_controller_1.getRole);
//     router.delete('/api/roles/:id', (0, auth_middleware_1.checkPermission)('DeleteRole'), role_controller_1.deleteRole);
//     router.delete('/api/rolePermission/:id', (0, auth_middleware_1.checkPermission)('DeleteRole'), role_controller_1.deleteRolePermission);
//     router.put('/api/roles/:id', (0, auth_middleware_1.checkPermission)('EditRole'), role_controller_1.updateRole);
//     router.post('/api/roles/permissions', (0, auth_middleware_1.checkPermission)('AddRolePermission'), role_controller_1.createRolePermeission);
//     router.post('/api/roles', createRole);
//     router.get('/api/roles',getAllRoles);
//     router.get('/api/roles/simple/:id', getSimpleRole);
//     router.get('/api/roles/:id',getRole);
//     router.delete('/api/roles/:id',deleteRole);
//     router.delete('/api/rolePermission/:id',deleteRolePermission);
//     router.put('/api/roles/:id',updateRole);
//     router.post('/api/roles/permissions', createRolePermeission);
// };
// exports.rolesRoutes = rolesRoutes;




import * as express from 'express';
import { checkPermission } from '../../../middlewares/auth.middleware';
import { createUser, deleteUser, getAllUser, getUser, updateUser } from '../controller/user.controller';
import { createRole,  createRolePermission, deleteRole, deleteRolePermission, getAllRoles, getRole, getSimpleRole, updateRole } from '../controller/role.controller';
 
export  const rolesRoutes =  (router: express.Router) => {
     router.post('/api/roles', createRole);
    router.get('/api/roles',getAllRoles);
    router.get('/api/roles/simple/:id', getSimpleRole);
    router.get('/api/roles/:id',getRole);
    router.delete('/api/roles/:id',deleteRole);
    router.delete('/api/rolePermission/:id',deleteRolePermission);
    router.put('/api/roles/:id',updateRole);
    router.post('/api/roles/permissions',createRolePermission);

};