"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPermission = exports.isAuthenticatedOne = exports.isAuthenticated = void 0;
const Jwt = require("jsonwebtoken");
const data_source_1 = require("../configs/data-source");
const config_1 = require("../configs/config");
const response_1 = require("../configs/response");
const permission_entity_1 = require("../modules/gestiondesutilisateurs/entity/permission.entity");
const isAuthenticated = async (req, res, next) => {
    const tokenBear = req.header('Authorization');
    if (!tokenBear) {
        return (0, response_1.generateServerErrorCode)(res, 401, 'token non renseigné', "Échec d'authentification");
    }
    const token = tokenBear.split(' ')[1];
    Jwt.verify(token, config_1.config.jwt.accessToken, (err, user) => {
        if (err)
            return (0, response_1.generateServerErrorCode)(res, 403, "Le jeton n'est pas valide", "Échec d'authentification");
        req.user = user;
        next();
    });
};
exports.isAuthenticated = isAuthenticated;
const isAuthenticatedOne = async (req, res, next) => {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
        const message = `Vous n'avez pas fourni de jeton d'authentification. Ajoutez-en un dans l'en-tête de la requête.`;
        return (0, response_1.generateServerErrorCode)(res, 401, 'token non renseigné', message);
    }
    const token = authorizationHeader.split(' ')[1];
    const decodedToken = Jwt.verify(token, config_1.config.jwt.accessToken, (error, decodedToken) => {
        if (error) {
            const message = `L'utilisateur n'est pas autorisé à accèder à cette ressource.`;
            return (0, response_1.generateServerErrorCode)(res, 401, 'token non renseigné', message);
        }
        console.log(decodedToken.userId, 'dfffffffffffffffffffffffffddddddddddd');
        console.log(decodedToken, 'ccccfffffffffffffffffffddddddddddd');
        if (decodedToken.userType == "Client") {
            console.log('iccccccc');
            req.body.client = decodedToken.clientId;
            req.body.userCreation = decodedToken.userId;
        }
        else {
            req.body.userCreation = decodedToken.userId;
        }
        const userId = decodedToken.userId;
        console.log("RRRRRRRRRR ===> ", req.body);
        console.log("decodedToken.userId ===> ", userId);
        console.log("req.body.userId ===> ", req.body.userId);
        if (req.body.userId && req.body.userId !== userId) {
            const message = `L'identifiant de l'utilisateur est invalide.`;
            return (0, response_1.generateServerErrorCode)(res, 401, "Le jeton n'est pas valide", message);
        }
        else {
            next();
        }
    });
};
exports.isAuthenticatedOne = isAuthenticatedOne;
const checkPermission = (resource) => {
    return async (req, res, next) => {
        console.log('JE VERIFIE PA MOI MEME ==> ', req.body);
        try {
            const user = await data_source_1.myDataSource.getRepository(permission_entity_1.Permission)
                .createQueryBuilder("permission")
                .leftJoin("permission.rolePermissions", "rolePermission")
                .leftJoin("rolePermission.role", "role")
                .leftJoin("role.users", "users")
                .where("users.id = :ident", { ident: req.body.userCreation || req.body.userId })
                .andWhere("permission.nom = :resou", { resou: resource })
                .getMany();
            //console.log(user,"ffffffffffffffffffffffffffffffffffff");
            if (user.length > 0) {
                next();
            }
            else {
                return (0, response_1.generateServerErrorCode)(res, 400, "Vous n'avez pas ce privilège", "Vous n'avez pas ce privilège");
            }
        }
        catch (error) {
            return (0, response_1.generateServerErrorCode)(res, 400, "Vous n'avez pas ce privilège", "Vous n'avez pas ce privilège");
        }
    };
};
exports.checkPermission = checkPermission;
