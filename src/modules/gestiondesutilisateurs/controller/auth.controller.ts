import { Request, Response } from "express";
import { User } from "../entity/user.entity";
import { JournalConnexion } from "../entity/journalConnexion";
import { sign, verify } from "jsonwebtoken";
import bcryptjs = require("bcryptjs");
import { myDataSource } from "../../../configs/data-source";
import {
  generateServerErrorCode,
  success,
  validateMessage,
} from "../../../configs/response";
import { config } from "../../../configs/config";
import { ValidationError, validate } from "class-validator";
import { Role } from "./../entity/role.entity";

// ─── REGISTER ────────────────────────────────────────────────────
export const Register = async (req: Request, res: Response) => {
  try {
    const { nomComplet, telephone, email, sexe, password } = req.body;

    if (!email || !password || !nomComplet || !telephone || !sexe) {
      return generateServerErrorCode(res, 400, "", "Tous les champs obligatoires ne sont pas renseignés");
    }

    const userExiste = await myDataSource.getRepository(User).findOne({ where: { email } });
    if (userExiste) {
      return generateServerErrorCode(res, 400, "", "Cet utilisateur existe déjà");
    }

    const hashedPassword = await bcryptjs.hash(password, 12);
const user = await myDataSource.getRepository(User).save({
  nomComplet, telephone, email, sexe,
  password: hashedPassword,
  roles: [],  // aucun rôle — admin devra l'assigner
});

    const { password: _, ...userData } = user;
    return success(res, 201, userData, "L'utilisateur est enregistré avec succès");

  } catch (error) {
    if (error instanceof ValidationError) return generateServerErrorCode(res, 400, error, "Erreur de validation");
    if (error.code === "ER_DUP_ENTRY") return generateServerErrorCode(res, 400, error, "Cet utilisateur existe déjà avec ce mail ou ce numéro de téléphone");
    return generateServerErrorCode(res, 500, "", "L'utilisateur n'a pas pu être enregistré. Réessayez dans quelques instants.");
  }
};

// ─── VERIFY MAIL ─────────────────────────────────────────────────
export const verifyMailAdress = async (req: Request, res: Response) => {
  try {
    const token = req.params.token;
    const user = await myDataSource.getRepository(User).findOne({ where: { tokenVerifyMail: token, mailIsVerifiy: false } });

    if (!user) return generateServerErrorCode(res, 400, "", "Ce lien n'est pas valide");

    const date = new Date();
    const diff = Math.abs(date.getTime() - user.createdTokenVerifyMail.getTime());
    const minutes = Math.floor(diff / 1000 / 60);

    if (minutes > 120) {
      const newToken = Array(3).fill(0).map(() => Math.random().toString(36).substring(2)).join("") + Date.now().toString(36);
      await myDataSource.getRepository(User).createQueryBuilder("user").update(User)
        .set({ createdTokenVerifyMail: new Date(), tokenVerifyMail: newToken })
        .where("user.tokenVerifyMail = :tv", { tv: token })
        .orWhere("user.mailIsVerifiy = :ev", { ev: false })
        .execute();
      return generateServerErrorCode(res, 400, "", "Ce lien a expiré. Veuillez revérifier votre boite mail pour une nouvelle confirmation");
    }

    user.mailIsVerifiy = true;
    await myDataSource.getRepository(User).save(user);
    return success(res, 200, user, "Votre mail a été vérifié avec succès");
  } catch (error) {
    return generateServerErrorCode(res, 500, "", "Une erreur est survenue lors de la vérification du mail");
  }
};

// ─── REGISTER ABONNER ────────────────────────────────────────────
export const RegisterAbonner = async (req: Request, res: Response) => {
  try {
    const { nomComplet, telephone, categorieAbonne } = req.body;
    if (!req.body.password || !nomComplet || !telephone || !categorieAbonne) {
      return generateServerErrorCode(res, 400, "", "Tous les champs obligatoires ne sont pas renseignés");
    }
    const userExiste = await myDataSource.getRepository(User).findOne({ where: { telephone } });
    if (userExiste) return generateServerErrorCode(res, 400, "", "Un compte existe déjà avec ce numéro de téléphone " + telephone);
    return success(res, 201, {}, "Votre compte a été créé avec succès");
  } catch (error) {
    if (error instanceof ValidationError) return generateServerErrorCode(res, 400, error, "Tous les champs obligatoires ne sont pas renseignés");
    if (error.code == "ER_DUP_ENTRY") return generateServerErrorCode(res, 400, error, "Un compte existe déjà avec ce email ou ce nom");
    return generateServerErrorCode(res, 500, "", "L'abonné n'a pas pu être enregistré. Réessayez dans quelques instants.");
  }
};

// ─── RESET PASSWORD ABONNER ──────────────────────────────────────
export const ResetPasswordAbonner = async (req: Request, res: Response) => {
  req.body.telephone = req.body.telephone.replace(/\s/g, "");
  try {
    if (!req.body.password || !req.body.telephone) return generateServerErrorCode(res, 400, "", "Tous les champs obligatoires ne sont pas renseignés");
    const userExiste = await myDataSource.getRepository(User).findOne({ where: { telephone: req.body.telephone } });
    if (!userExiste) return generateServerErrorCode(res, 400, "", "Ce compte n'existe pas");
    myDataSource.getRepository(User).merge(userExiste, { password: await bcryptjs.hash(req.body.password, 12) });
    await myDataSource.getRepository(User).save(userExiste);
    return success(res, 200, "data", "Votre mot de passe a été modifié avec succès");
  } catch (error) {
    return generateServerErrorCode(res, 500, "", "L'abonné n'a pas pu être enregistré. Réessayez dans quelques instants.");
  }
};

// ─── LOGIN ───────────────────────────────────────────────────────
export const Login = async (req: Request, res: Response) => {
  try {
    if (!req.body.email || !req.body.password) {
      return generateServerErrorCode(res, 400, "errors", "L'email et le mot de passe est une propriété requise.");
    }

    const user = await myDataSource
      .getRepository(User)
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.roles", "role")                          // ✅ roles (tableau)
      .leftJoinAndSelect("role.rolePermissions", "rolePermission")
      .leftJoinAndSelect("rolePermission.permission", "permission")
      .where("user.email = :email", { email: req.body.email })
      .getOne();

    if (!user) {
      return generateServerErrorCode(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
    }

    if (!user.statut) {
      return generateServerErrorCode(res, 400, "Invalid Credentials", "Vous n'êtes pas autorisé à vous connecter. Veuillez contacter l'administrateur");
    }

    // ✅ Vérification avec roles[] au lieu de role
    const hasRoleId6 = user.roles?.some(r => r.id === 6)
    if (hasRoleId6) {
      return generateServerErrorCode(res, 400, "Invalid Credentials", "Vous n'êtes pas autorisé à vous connecter. Veuillez contacter l'administrateur");
    }

    if (!(await bcryptjs.compare(req.body.password, user.password))) {
      return generateServerErrorCode(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
    }

    const accessToken  = sign({ userId: user.id, userType: "staff" }, config.jwt.accessToken);
    const refreshToken = sign({ userId: user.id, userType: "staff" }, config.jwt.refreshToken);

    const { password, ...data } = user;
    return success(res, 200, { user: data, token: accessToken, refreshToken }, "L'authentification réussit");
  } catch (error) {
    console.log("mon erreur", error);
    return generateServerErrorCode(res, 500, error, "Réessayez dans quelques instants.");
  }
};

// ─── CODE VERIFICATION ───────────────────────────────────────────
export const codeVerification = async (req: Request, res: Response) => {
  const { telephone, code, verifyNumber, abonneId, userId } = req.body;
  console.log(verifyNumber, code, telephone, abonneId);
};

export const sendVerificationCode = async (req: Request, res: Response) => {};

// ─── SEND RESET PASSWORD CODE ────────────────────────────────────
export const SendResetPasswordCode = async (req: Request, res: Response) => {
  req.body.telephone = req.body.telephone.replace(/\s/g, "");
  try {
    if (!req.body.telephone) return generateServerErrorCode(res, 400, "errors", "Le numéro de téléphone est requise.");
    const user = await myDataSource.getRepository(User).findOne({ where: { telephone: req.body.telephone } });
    if (!user) return generateServerErrorCode(res, 400, "Invalid Credentials", "Ce compte n'existe pas");
    const { password, ...data } = user;
    return success(res, 200, data, "Utilisateur trouvé");
  } catch (e) {
    return generateServerErrorCode(res, 500, e, "Réessayez dans quelques instants.");
  }
};

// ─── LOGIN ABONNER ───────────────────────────────────────────────
export const LoginAbonner = async (req: Request, res: Response) => {
  try {
    if (!req.body.telephone || !req.body.password) return generateServerErrorCode(res, 400, "errors", "Le numéro de téléphone et le mot de passe sont des propriétés requises.");
    const abonne = await myDataSource.getRepository(User).findOne({ where: { telephone: req.body.telephone } });
    if (!abonne) return generateServerErrorCode(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
    if (!(await bcryptjs.compare(req.body.password, abonne.password))) return generateServerErrorCode(res, 400, "Invalid Credentials", "Les informations d'identification sont invalides");
    const { password, ...data } = abonne;
    return success(res, 200, data, "L'authentification réussit");
  } catch (error) {
    return generateServerErrorCode(res, 500, error, "Réessayez dans quelques instants.");
  }
};

// ─── REGISTER PASSPORT ───────────────────────────────────────────
export const RegisterPassport = async (req: Request, res: Response) => {
  try {
    const { nom, prenoms, telephone, email, sexe, password } = req.body;
    if (!email || !password || !nom || !prenoms || !telephone || !sexe) return res.status(400).send({ message: "Tous les champs obligatoires ne sont pas renseignés" });
    const user = await myDataSource.getRepository(User).findOne({ where: { email } });
    if (!user) {
      const newUser = await myDataSource.getRepository(User).save({ nom, prenoms, telephone, email, sexe, password: await bcryptjs.hash(password, 12) });
      const token = sign({ user: newUser.id }, config.jwt.accessToken, { expiresIn: 10000000 });
      const userToReturn = { ...newUser, ...{ token } };
      delete userToReturn.password;
      res.status(200).json(userToReturn);
    } else {
      generateServerErrorCode(res, 403, "erreur d'enregistrement", "L'UTILISATEUR EXISTE DÉJÀ");
    }
  } catch (e) {
    generateServerErrorCode(res, 500, e, "Quelque chose ne s'est pas bien passé");
  }
};

// ─── LOGIN PASSPORT ──────────────────────────────────────────────
export const LoginPassport = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await myDataSource.getRepository(User).findOneBy({ email });
    if (user && user.email) {
      if (await bcryptjs.compare(password, user.password)) {
        const accessToken  = sign({ user: user.id }, config.jwt.accessToken, { expiresIn: 10000000 });
        const refreshToken = sign({ user: user.id }, "refresh_secret", { expiresIn: 24 * 60 * 60 });
        res.cookie("token", accessToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
        res.cookie("refreshToken", refreshToken, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
        res.status(200).json({ ...user, accessToken });
      } else {
        generateServerErrorCode(res, 403, "login password error", "login password error");
      }
    } else {
      generateServerErrorCode(res, 404, "login email error", "USER_DOES_NOT_EXIST");
    }
  } catch (error) {
    return generateServerErrorCode(res, 404, "login email error", "USER_DOES_NOT_EXIST");
  }
};

// ─── AUTHENTICATED USER ──────────────────────────────────────────
export const AuthenticatedUser = async (req: Request, res: Response) => {
  try {
    const accessToken = req.cookies["accessToken"];
    const payload: any = verify(accessToken, "access_secret");
    if (!payload) return res.status(401).send({ message: "Unauthenticated" });
    const user = await myDataSource.getRepository(User).findOne({ where: { id: payload.id } });
    if (!user) return res.status(401).send({ message: "Unauthenticated" });
    const { password, ...data } = user;
    res.send(data);
  } catch (e) {
    return res.status(401).send({ message: "Unauthenticated" });
  }
};

// ─── REFRESH ─────────────────────────────────────────────────────
export const Refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies["refreshToken"];
    const payload: any = verify(refreshToken, config.jwt.refreshToken);
    if (!payload) return res.status(401).send({ message: "unauthenticated" });
    const accessToken = sign({ user: payload.user }, "access_secret", { expiresIn: 60 * 60 });
    res.cookie("accessToken", accessToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.send({ message: "success" });
  } catch (e) {
    return res.status(401).send({ message: "unauthenticated" });
  }
};

// ─── VERIFY AUTH ─────────────────────────────────────────────────
export const verifyAuth = async (req: Request, res: Response) => {
  try {
    const api_token = req.body["api_token"];
    const payload: any = verify(api_token, config.jwt.accessToken);
    if (!payload) return res.status(401).send({ message: "unauthenticated" });
    res.status(200).send({ message: "success" });
  } catch (e) {
    return res.status(401).send({ message: "unauthenticated" });
  }
};

// ─── LOGOUT ──────────────────────────────────────────────────────
export const Logout = async (req: Request, res: Response) => {
  const journal = new JournalConnexion();
  if (typeof req.query.userId === "string") journal.entityId = req.query.userId;
  if (typeof req.query.userName === "string") journal.userName = req.query.userName;
  journal.action = "Déconnexion";
  myDataSource.getRepository(JournalConnexion).save(journal);
  res.cookie("accessToken", "", { maxAge: 0 });
  res.cookie("refreshToken", "", { maxAge: 0 });
  res.status(200).json({ message: "Vous êtes déconnecté" });
};