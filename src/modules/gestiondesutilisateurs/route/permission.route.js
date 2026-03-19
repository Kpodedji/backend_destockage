"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.permissionsRoutes = void 0;
const permission_controller_1 = require("../controller/permission.controller");
const permissionsRoutes = (router) => {
    router.post('/api/permissions', permission_controller_1.createPermission);
    router.get('/api/permissions', permission_controller_1.getPermissions);
    router.get('/api/all/permissions', permission_controller_1.getAllPermissions);
    router.get('/api/permissions/:id', permission_controller_1.getPermission);
    router.get('/api/resteante/permissions/:userId', permission_controller_1.getPermissionNotIn);
    router.delete('/api/permissions/:id', permission_controller_1.deletePermission);
    router.put('/api/permissions/:id', permission_controller_1.updatePermission);
};
exports.permissionsRoutes = permissionsRoutes;
