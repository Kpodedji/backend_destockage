"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRoute = void 0;
const user_controller_1 = require("../controller/user.controller");
const UserRoute = (router) => {
    router.get('/api/User', user_controller_1.getAllUser);
    router.post('/api/creeruser', user_controller_1.createUser);
    router.get('/api/users/:id', user_controller_1.getUser); // ✅ /:id ajouté
    router.put('/api/Modifieruser/:id', user_controller_1.updateUser); // ✅ /:id ajouté
    router.delete('/api/supprimerusers/:id', user_controller_1.deleteUser); // ✅ /:id ajouté
};
exports.UserRoute = UserRoute;
