"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logout = exports.verifyAuth = exports.Refresh = exports.AuthenticatedUser = exports.LoginPassport = exports.RegisterPassport = exports.LoginAbonner = exports.SendResetPasswordCode = exports.sendVerificationCode = exports.codeVerification = exports.Login = exports.ResetPasswordAbonner = exports.RegisterAbonner = exports.verifyMailAdress = exports.Register = void 0;
const user_entity_1 = require("../entity/user.entity");
const journalConnexion_1 = require("../entity/journalConnexion");
const jsonwebtoken_1 = require("jsonwebtoken");
const bcryptjs = require("bcryptjs");
const data_source_1 = require("../../../configs/data-source");
const response_1 = require("../../../configs/response");
const config_1 = require("../../../configs/config");
const class_validator_1 = require("class-validator");
// ─── REGISTER ────────────────────────────────────────────────────
const Register = async (req, res) => {
    try {
        const { nomComplet, telephone, email, sexe, password } = req.body;
        if (!email || !password || !nomComplet || !telephone || !sexe) {
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Tous les champs obligatoires ne sont pas renseignés");
        }
        const userExiste = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { email } });
        if (userExiste) {
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Cet utilisateur existe déjà");
        }
        const hashedPassword = await bcryptjs.hash(password, 12);
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).save({
            nomComplet, telephone, email, sexe,
            password: hashedPassword,
            roles: [], // aucun rôle — admin devra l'assigner
        });
        const { password: _, ...userData } = user;
        return (0, response_1.success)(res, 201, userData, "L'utilisateur est enregistré avec succès");
    }
    catch (error) {
        if (error instanceof class_validator_1.ValidationError)
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Erreur de validation");
        if (error.code === "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Cet utilisateur existe déjà avec ce mail ou ce numéro de téléphone");
        return (0, response_1.generateServerErrorCode)(res, 500, "", "L'utilisateur n'a pas pu être enregistré. Réessayez dans quelques instants.");
    }
};
exports.Register = Register;
// ─── VERIFY MAIL ─────────────────────────────────────────────────
const verifyMailAdress = async (req, res) => {
    try {
        const token = req.params.token;
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { tokenVerifyMail: token, mailIsVerifiy: false } });
        if (!user)
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Ce lien n'est pas valide");
        const date = new Date();
        const diff = Math.abs(date.getTime() - user.createdTokenVerifyMail.getTime());
        const minutes = Math.floor(diff / 1000 / 60);
        if (minutes > 120) {
            const newToken = Array(3).fill(0).map(() => Math.random().toString(36).substring(2)).join("") + Date.now().toString(36);
            await data_source_1.myDataSource.getRepository(user_entity_1.User).createQueryBuilder("user").update(user_entity_1.User)
                .set({ createdTokenVerifyMail: new Date(), tokenVerifyMail: newToken })
                .where("user.tokenVerifyMail = :tv", { tv: token })
                .orWhere("user.mailIsVerifiy = :ev", { ev: false })
                .execute();
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Ce lien a expiré. Veuillez revérifier votre boite mail pour une nouvelle confirmation");
        }
        user.mailIsVerifiy = true;
        await data_source_1.myDataSource.getRepository(user_entity_1.User).save(user);
        return (0, response_1.success)(res, 200, user, "Votre mail a été vérifié avec succès");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, "", "Une erreur est survenue lors de la vérification du mail");
    }
};
exports.verifyMailAdress = verifyMailAdress;
// ─── REGISTER ABONNER ────────────────────────────────────────────
const RegisterAbonner = async (req, res) => {
    try {
        const { nomComplet, telephone, categorieAbonne } = req.body;
        if (!req.body.password || !nomComplet || !telephone || !categorieAbonne) {
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Tous les champs obligatoires ne sont pas renseignés");
        }
        const userExiste = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { telephone } });
        if (userExiste)
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Un compte existe déjà avec ce numéro de téléphone " + telephone);
        return (0, response_1.success)(res, 201, {}, "Votre compte a été créé avec succès");
    }
    catch (error) {
        if (error instanceof class_validator_1.ValidationError)
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Tous les champs obligatoires ne sont pas renseignés");
        if (error.code == "ER_DUP_ENTRY")
            return (0, response_1.generateServerErrorCode)(res, 400, error, "Un compte existe déjà avec ce email ou ce nom");
        return (0, response_1.generateServerErrorCode)(res, 500, "", "L'abonné n'a pas pu être enregistré. Réessayez dans quelques instants.");
    }
};
exports.RegisterAbonner = RegisterAbonner;
// ─── RESET PASSWORD ABONNER ──────────────────────────────────────
const ResetPasswordAbonner = async (req, res) => {
    req.body.telephone = req.body.telephone.replace(/\s/g, "");
    try {
        if (!req.body.password || !req.body.telephone)
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Tous les champs obligatoires ne sont pas renseignés");
        const userExiste = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { telephone: req.body.telephone } });
        if (!userExiste)
            return (0, response_1.generateServerErrorCode)(res, 400, "", "Ce compte n'existe pas");
        data_source_1.myDataSource.getRepository(user_entity_1.User).merge(userExiste, { password: await bcryptjs.hash(req.body.password, 12) });
        await data_source_1.myDataSource.getRepository(user_entity_1.User).save(userExiste);
        return (0, response_1.success)(res, 200, "data", "Votre mot de passe a été modifié avec succès");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, "", "L'abonné n'a pas pu être enregistré. Réessayez dans quelques instants.");
    }
};
exports.ResetPasswordAbonner = ResetPasswordAbonner;
// ─── LOGIN ───────────────────────────────────────────────────────
const Login = async (req, res) => {
    try {
        if (!req.body.email || !req.body.password) {
            return (0, response_1.generateServerErrorCode)(res, 400, "errors", "L'email et le mot de passe est une propriété requise.");
        }
        const user = await data_source_1.myDataSource
            .getRepository(user_entity_1.User)
            .createQueryBuilder("user")
            .leftJoinAndSelect("user.roles", "role") // ✅ roles (tableau)
            .leftJoinAndSelect("role.rolePermissions", "rolePermission")
            .leftJoinAndSelect("rolePermission.permission", "permission")
            .where("user.email = :email", { email: req.body.email })
            .getOne();
        if (!user) {
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
        }
        if (!user.statut) {
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Vous n'êtes pas autorisé à vous connecter. Veuillez contacter l'administrateur");
        }
        // ✅ Vérification avec roles[] au lieu de role
        const hasRoleId6 = user.roles?.some(r => r.id === 6);
        if (hasRoleId6) {
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Vous n'êtes pas autorisé à vous connecter. Veuillez contacter l'administrateur");
        }
        if (!(await bcryptjs.compare(req.body.password, user.password))) {
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
        }
        const accessToken = (0, jsonwebtoken_1.sign)({ userId: user.id, userType: "staff" }, config_1.config.jwt.accessToken);
        const refreshToken = (0, jsonwebtoken_1.sign)({ userId: user.id, userType: "staff" }, config_1.config.jwt.refreshToken);
        const { password, ...data } = user;
        return (0, response_1.success)(res, 200, { user: data, token: accessToken, refreshToken }, "L'authentification réussit");
    }
    catch (error) {
        console.log("mon erreur", error);
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Réessayez dans quelques instants.");
    }
};
exports.Login = Login;
// ─── CODE VERIFICATION ───────────────────────────────────────────
const codeVerification = async (req, res) => {
    const { telephone, code, verifyNumber, abonneId, userId } = req.body;
    console.log(verifyNumber, code, telephone, abonneId);
};
exports.codeVerification = codeVerification;
const sendVerificationCode = async (req, res) => { };
exports.sendVerificationCode = sendVerificationCode;
// ─── SEND RESET PASSWORD CODE ────────────────────────────────────
const SendResetPasswordCode = async (req, res) => {
    req.body.telephone = req.body.telephone.replace(/\s/g, "");
    try {
        if (!req.body.telephone)
            return (0, response_1.generateServerErrorCode)(res, 400, "errors", "Le numéro de téléphone est requise.");
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { telephone: req.body.telephone } });
        if (!user)
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Ce compte n'existe pas");
        const { password, ...data } = user;
        return (0, response_1.success)(res, 200, data, "Utilisateur trouvé");
    }
    catch (e) {
        return (0, response_1.generateServerErrorCode)(res, 500, e, "Réessayez dans quelques instants.");
    }
};
exports.SendResetPasswordCode = SendResetPasswordCode;
// ─── LOGIN ABONNER ───────────────────────────────────────────────
const LoginAbonner = async (req, res) => {
    try {
        if (!req.body.telephone || !req.body.password)
            return (0, response_1.generateServerErrorCode)(res, 400, "errors", "Le numéro de téléphone et le mot de passe sont des propriétés requises.");
        const abonne = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { telephone: req.body.telephone } });
        if (!abonne)
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
        if (!(await bcryptjs.compare(req.body.password, abonne.password)))
            return (0, response_1.generateServerErrorCode)(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
        const { password, ...data } = abonne;
        return (0, response_1.success)(res, 200, data, "L'authentification réussit");
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 500, error, "Réessayez dans quelques instants.");
    }
};
exports.LoginAbonner = LoginAbonner;
// ─── REGISTER PASSPORT ───────────────────────────────────────────
const RegisterPassport = async (req, res) => {
    try {
        const { nom, prenoms, telephone, email, sexe, password } = req.body;
        if (!email || !password || !nom || !prenoms || !telephone || !sexe)
            return res.status(400).send({ message: "Tous les champs obligatoires ne sont pas renseignés" });
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { email } });
        if (!user) {
            const newUser = await data_source_1.myDataSource.getRepository(user_entity_1.User).save({ nom, prenoms, telephone, email, sexe, password: await bcryptjs.hash(password, 12) });
            const token = (0, jsonwebtoken_1.sign)({ user: newUser.id }, config_1.config.jwt.accessToken, { expiresIn: 10000000 });
            const userToReturn = { ...newUser, ...{ token } };
            delete userToReturn.password;
            res.status(200).json(userToReturn);
        }
        else {
            (0, response_1.generateServerErrorCode)(res, 403, "erreur d'enregistrement", "L'UTILISATEUR EXISTE DÉJÀ");
        }
    }
    catch (e) {
        (0, response_1.generateServerErrorCode)(res, 500, e, "Quelque chose ne s'est pas bien passé");
    }
};
exports.RegisterPassport = RegisterPassport;
// ─── LOGIN PASSPORT ──────────────────────────────────────────────
const LoginPassport = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOneBy({ email });
        if (user && user.email) {
            if (await bcryptjs.compare(password, user.password)) {
                const accessToken = (0, jsonwebtoken_1.sign)({ user: user.id }, config_1.config.jwt.accessToken, { expiresIn: 10000000 });
                const refreshToken = (0, jsonwebtoken_1.sign)({ user: user.id }, "refresh_secret", { expiresIn: 24 * 60 * 60 });
                res.cookie("token", accessToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
                res.cookie("refreshToken", refreshToken, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
                res.status(200).json({ ...user, accessToken });
            }
            else {
                (0, response_1.generateServerErrorCode)(res, 403, "login password error", "login password error");
            }
        }
        else {
            (0, response_1.generateServerErrorCode)(res, 404, "login email error", "USER_DOES_NOT_EXIST");
        }
    }
    catch (error) {
        return (0, response_1.generateServerErrorCode)(res, 404, "login email error", "USER_DOES_NOT_EXIST");
    }
};
exports.LoginPassport = LoginPassport;
// ─── AUTHENTICATED USER ──────────────────────────────────────────
const AuthenticatedUser = async (req, res) => {
    try {
        const accessToken = req.cookies["accessToken"];
        const payload = (0, jsonwebtoken_1.verify)(accessToken, "access_secret");
        if (!payload)
            return res.status(401).send({ message: "Unauthenticated" });
        const user = await data_source_1.myDataSource.getRepository(user_entity_1.User).findOne({ where: { id: payload.id } });
        if (!user)
            return res.status(401).send({ message: "Unauthenticated" });
        const { password, ...data } = user;
        res.send(data);
    }
    catch (e) {
        return res.status(401).send({ message: "Unauthenticated" });
    }
};
exports.AuthenticatedUser = AuthenticatedUser;
// ─── REFRESH ─────────────────────────────────────────────────────
const Refresh = async (req, res) => {
    try {
        const refreshToken = req.cookies["refreshToken"];
        const payload = (0, jsonwebtoken_1.verify)(refreshToken, config_1.config.jwt.refreshToken);
        if (!payload)
            return res.status(401).send({ message: "unauthenticated" });
        const accessToken = (0, jsonwebtoken_1.sign)({ user: payload.user }, "access_secret", { expiresIn: 60 * 60 });
        res.cookie("accessToken", accessToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
        res.send({ message: "success" });
    }
    catch (e) {
        return res.status(401).send({ message: "unauthenticated" });
    }
};
exports.Refresh = Refresh;
// ─── VERIFY AUTH ─────────────────────────────────────────────────
const verifyAuth = async (req, res) => {
    try {
        const api_token = req.body["api_token"];
        const payload = (0, jsonwebtoken_1.verify)(api_token, config_1.config.jwt.accessToken);
        if (!payload)
            return res.status(401).send({ message: "unauthenticated" });
        res.status(200).send({ message: "success" });
    }
    catch (e) {
        return res.status(401).send({ message: "unauthenticated" });
    }
};
exports.verifyAuth = verifyAuth;
// ─── LOGOUT ──────────────────────────────────────────────────────
const Logout = async (req, res) => {
    const journal = new journalConnexion_1.JournalConnexion();
    if (typeof req.query.userId === "string")
        journal.entityId = req.query.userId;
    if (typeof req.query.userName === "string")
        journal.userName = req.query.userName;
    journal.action = "Déconnexion";
    data_source_1.myDataSource.getRepository(journalConnexion_1.JournalConnexion).save(journal);
    res.cookie("accessToken", "", { maxAge: 0 });
    res.cookie("refreshToken", "", { maxAge: 0 });
    res.status(200).json({ message: "Vous êtes déconnecté" });
};
exports.Logout = Logout;
