"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authentication = void 0;
const auth_controller_1 = require("../controller/auth.controller");
const authentication = (router) => {
    router.post('/api/auth/register', auth_controller_1.Register);
    //router.post('/auth/registernew', RegisterPassport)
    //router.post('/auth/loginnew', LoginPassport)
    router.post('/api/sendrestepasswordcode/abonner', auth_controller_1.SendResetPasswordCode);
    router.post('/api/resetpassword/abonner', auth_controller_1.ResetPasswordAbonner);
    router.post('/api/login/abonner', auth_controller_1.LoginAbonner);
    router.post('/api/checkverification', auth_controller_1.codeVerification);
    router.post('/api/auth/login', auth_controller_1.Login);
    router.get('/api/auth/user', auth_controller_1.AuthenticatedUser);
    router.post('/api/auth/refresh', auth_controller_1.Refresh);
    router.post('/api/auth/verify_token', auth_controller_1.verifyAuth);
    router.get('/api/auth/logout', auth_controller_1.Logout);
};
exports.authentication = authentication;
