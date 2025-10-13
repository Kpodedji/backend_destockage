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
// import { Abonne } from "../../gestiondesabonnets/entity/Abonne";
//import twilio = require("twilio");
// import { sendverificationcode, verification } from "../../gestiondesnotifications/controller/envoieSMS";
// import { replaceAndSend } from "../../gestiondesnotifications/controller/envoieSMS";
// import { password } from './../../gestiondesabonnets/controller/abonne.controller';
import { Role } from "./../entity/role.entity";
import { Client } from "../../gestiondescommandes/entity/Client";
import { mailConfirm } from "../../gestiondescontactsSMS/controller/envoieMail";

//const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN)

export const Register = async (req: Request, res: Response) => {
  try {
    const { nomComplet, telephone, email, sexe, password } = req.body;

    if (!email || !password || !nomComplet || !telephone || !sexe) {
      return generateServerErrorCode(
        res,
        400,
        "",
        "Tous les champs obligatoires ne sont pas renseigner"
      );
    }

    const userExiste = await myDataSource.getRepository(User).findOne({
      where: { email: email },
    });

    if (userExiste) {
      return generateServerErrorCode(
        res,
        400,
        "",
        "Cet utilisateur existe déjà"
      );
    }

    const user = await myDataSource.getRepository(User).save({
      nomComplet,
      telephone,
      email,
      sexe,
      password,
    });
    return success(res, 201, user, "L'utilisateur est enregistré avec succès");
  } catch (error) {
    if (error instanceof ValidationError) {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Ce transfert existe déjà"
      );
    }
    if (error.code == "ER_DUP_ENTRY") {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Cet utilisateur existe déjà avec ce mail ou le numéro de téléphone"
      );
    }
    return generateServerErrorCode(
      res,
      500,
      "",
      "L'utilisateur n'a pas pu être enregistré. Réessayez dans quelques instants."
    );
  }
};

export const verifyMailAdress = async (req: Request, res: Response) => {
  try {
    
    const token = req.params.token;
    const user = await myDataSource.getRepository(User).findOne({
      where: { tokenVerifyMail: token, mailIsVerifiy: false },
    });

    if (!user) {
      console.log("Je suis là 2");
      return generateServerErrorCode(res, 400, "", "Ce lien n'est pas valide");
    }

    const date = new Date();
    const dateToken = user.createdTokenVerifyMail;
    const diff = Math.abs(date.getTime() - dateToken.getTime());
    const minutes = Math.floor(diff / 1000 / 60);

    if (minutes > 120) {
      console.log("Je suis là 3");
      // ON verife si le comtpe n'est pas encore activé on renvoie un autre mail
        //mise a jour dans la base
        const newToken = Array(3).fill(0).map(() => Math.random().toString(36).substring(2)).join('') + Date.now().toString(36);
          const maj = await myDataSource
          .getRepository(User)
          .createQueryBuilder("user")
          .update(User)
          .set({ 
            createdTokenVerifyMail: new Date(),
            tokenVerifyMail: newToken,
          })
          .where("user.tokenVerifyMail = :tv", { tv: token })
          .orWhere("user.mailIsVerifiy = :ev", { ev: false })
          .execute();
        //fin
        const data = {
          client: user.nomComplet,
          subject: "Confirmation d'adresse mail",
          email: user.email,
          url:
            "httpS://boutique.nostests.com/account/register?confirmation=" +
            newToken,
        };
        mailConfirm(data);
      //FIN

      return generateServerErrorCode(
        res,
        400,
        "",
        "Ce lien a expiré. Veuillez reverifer votre boite mail pour une nouvelle confirmation"
      );
      

    }

    user.mailIsVerifiy = true;
    await myDataSource.getRepository(User).save(user);
    return success(res, 200, user, "Votre mail a été vérifié avec succès");
  } catch (error) {
    return generateServerErrorCode(
      res,
      500,
      "",
      "Une erreur est survenue lors de la vérification du mail"
    );
  }
};

// export const RegisterMarchand = async (req: Request, res: Response) => {
//     try {
//         const { nomComplet, email, password } = req.body;
//         console.log('Données envoyées', req.body);

//         if (!nomComplet || !email || !password) {
//             return generateServerErrorCode(res, 400, '', 'Tous les champs obligatoires ne sont pas renseignés');
//         }

//         const userExiste = await myDataSource.getRepository(User).findOne({
//             where: { email: email }
//         });

//         if (userExiste) {
//             console.error('Erreur client existe:');
//             return generateServerErrorCode(res, 400, '', 'Vous avez déjà un compte');
//         }

//         const hashedPassword = password;

//         await myDataSource.manager.transaction(async (transactionalEntityManager) => {
//             const user = transactionalEntityManager.getRepository(User).create({
//                 nomComplet,
//                 email,
//                 password: hashedPassword
//             });

//             console.log('User à sauvegarder:', user);
//             await transactionalEntityManager.getRepository(User).save(user);
//             console.log('User sauvegardé:', user);

//             const client = transactionalEntityManager.getRepository(Client).create({
//                 nomComplet: user.nomComplet,
//                 email: user.email,
//                 user: user
//             });

//             console.log('Client à sauvegarder:', client);
//             await transactionalEntityManager.getRepository(Client).save(client);
//             console.log('Client sauvegardé:', client);

//             user.client = client;
//             await transactionalEntityManager.getRepository(User).save(user);
//             console.log('User mis à jour avec clientId:', user);

//             return { user, client };
//         }).then(result => {
//             return success(res, 201, result, "Le compte a été créé avec succès");
//         }).catch(error => {
//             console.error('Erreur lors de la transaction:', error);
//             if (error instanceof ValidationError) {
//             console.error('Erreur lors de la transaction 1:');
//                 return generateServerErrorCode(res, 400, 'Ce compte existe déjà', 'Ce compte existe déjà');
//             }
//             return generateServerErrorCode(res, 500, '', "Le compte n'a pas été créé. Réessayez dans quelques instants.");
//         });
//     } catch (error) {
//         console.error('Erreur hors transaction:', error);
//         return generateServerErrorCode(res, 500, '', "Le compte n'a pas été créé. Réessayez dans quelques instants.");
//     }
// };

export const RegisterClient = async (req: Request, res: Response) => {
  try {
    const { nomComplet, telephone, email, password } = req.body;
    if (!nomComplet || !telephone || !email || !password) {
      return generateServerErrorCode(
        res,
        400,
        "",
        "Tous les champs obligatoires ne sont pas renseignés"
      );
    }
    // const userExiste = await myDataSource.getRepository(User).findOne({
    //     where: { email: email }
    // });
    const ent = myDataSource.getRepository(User).create(req.body);
    const errors = await validate(ent);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }

    const userExiste = await myDataSource
      .getRepository(User)
      .createQueryBuilder("user")
      .where("user.email = :email", { email })
      .orWhere("user.telephone = :telephone", { telephone })
      .getOne();

    const role = await myDataSource.getRepository(Role).findOne({
      where: { id: 6 },
    });


    if (userExiste) {
      return generateServerErrorCode(res, 400, "", "Vous avez déjà un compte");
    }

    const hashedPassword = password;
    // const hashedPassword = await bcryptjs.hash(password, 12);

    await myDataSource.manager
      .transaction(async (transactionalEntityManager) => {
        const user = transactionalEntityManager.getRepository(User).create({
          nomComplet,
          telephone,
          email,
          password: hashedPassword,
          role: role,
          tokenVerifyMail: Array(3).fill(0).map(() => Math.random().toString(36).substring(2)).join('') + Date.now().toString(36),
          // tokenVerifyMail: Math.random().toString(36).substring(2, 15),
          createdTokenVerifyMail: new Date(),
        });

        console.log("User à sauvegarder:", user);
        await transactionalEntityManager.getRepository(User).save(user);
        console.log("User sauvegardé:", user);

        const client = transactionalEntityManager.getRepository(Client).create({
          nomComplet: user.nomComplet,
          telephone: user.telephone,
          email: user.email,
          user: user,
        });

        console.log("Client à sauvegarder:", client);
        await transactionalEntityManager.getRepository(Client).save(client);
        console.log("Client sauvegardé:", client);

        user.client = client;
        await transactionalEntityManager.getRepository(User).save(user);
        console.log("User mis à jour avec clientId:", user);

        //envoie de mail
        const data = {
          client: client.nomComplet,
          subject: "Confirmation d'adresse mail",
          email: client.email,
          url:
            // "http://localhost:4002/account/register?confirmation=" +
            "httpS://boutique.laposte.bj/account/register?confirmation=" +
            user.tokenVerifyMail,
        };
        mailConfirm(data);
        // return
        const message = "Operation effectuéer avec succès!";
        return { message };
        // return { user, client };
      })
      .then((result) => {
        console.log("Transaction réussie, résultat:", result);
        return success(res, 201, result, "Le compte a été créé avec succès");
      })
      .catch((error) => {
        console.error("Erreur lors de la transaction:", error);
        return generateServerErrorCode(
          res,
          500,
          "",
          "Le compte n'a pas été créé. Réessayez dans quelques instants."
        );
      });
  } catch (error) {
    console.error("Erreur hors transaction:", error);
    return generateServerErrorCode(
      res,
      500,
      "",
      "Le compte n'a pas été créé. Réessayez dans quelques instants."
    );
  }
};

// export const LoginMarchand = async (req: Request, res: Response) => {
//     try {
//         if(!req.body.email || !req.body.password) {
//             const message =  "L'email et le mot de passe sont obligatoires" ;
//             return generateServerErrorCode(res,400,'errors',message);
//         }
//         const user = await myDataSource.getRepository(User)
//         .createQueryBuilder("user")
//         .where("user.email = :email", { email: req.body.email})
//         .getOne();

//         if(!user) {
//             return generateServerErrorCode(res,400,'Informations incorrectes',"Les informations d'identification sont invalides1");
//         }
//         if(!await bcryptjs.compare(req.body.password, user.password)) {
//             return generateServerErrorCode(res,400,'Informations incorrectes',"Les informations d'identification sont invalides2");
//         }
//         const accessToken = sign({ userId: user.id,
//               userType: 'staff' }, config.jwt.accessToken);

//         const refreshToken = sign({ userId: user.id,
//               userType: 'staff' }, config.jwt.refreshToken);
//         const {password, ...data} = user;
//         const newdata =
//         {
//             user:data,
//             token:accessToken,
//             refreshToken
//         }
//         return success(res,200,newdata,"L'authentification a été fait avec succès");
//     } catch (error) {
//         const message = `Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message)
//     }
// }

export const LoginClient = async (req: Request, res: Response) => {
  try {
    // console.log("Avant vérification", req.body);
    if (!req.body.email || !req.body.password) {
      const message = "L'email et le mot de passe sont obligatoires";
      return generateServerErrorCode(res, 400, "errors", message);
    }

    const user = await myDataSource
      .getRepository(User)
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.client", "client")
      .where("user.email = :email", { email: req.body.email })
      .getOne();
    console.log("User", user);

    if (!user) {
      console.log("User incorrecte");
      return generateServerErrorCode(
        res,
        400,
        "Informations incorrectes",
        "Les informations d'identification sont invalides"
      );
    }

    console.log(user.mailIsVerifiy);

    if (!user.mailIsVerifiy) {
      return generateServerErrorCode(
        res,
        400,
        "Compte non activé",
        "Veuillez vérifier votre boîte mail afin de valider votre compte"
      );
    }

    const passwordMatch = await bcryptjs.compare(
      req.body.password,
      user.password
    );

    if (!passwordMatch) {
      console.log("Password incorrecte");
      return generateServerErrorCode(
        res,
        400,
        "Informations incorrectes",
        "Les informations d'identification sont invalides"
      );
    }

    console.log("Avant token");
    const accessToken = sign(
      { userId: user.id, clientId : user.client.id, userType: "Client" },
      config.jwt.accessToken
    );
    const refreshToken = sign(
      { userId: user.id, clientId : user.client.id, userType: "Client" },
      config.jwt.refreshToken
    );
    console.log("Après token");

    const { password, ...userData } = user;
    console.log("Après user", user);

    const _userData = {
      id: user.id,
      nomComplet: user.nomComplet,
      telephone: user.telephone,
      email: user.email,
      sexe: user.sexe,
      client: {
        id: user.client?.id || null
      }
    };

    const responseData = {
      user: _userData,
      token: accessToken,
      refreshToken,
    };
    console.log("Response data", responseData);

    return success(
      res,
      200,
      responseData,
      "L'authentification a été faite avec succès"
    );
  } catch (error) {
    const message = `Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const RegisterAbonner = async (req: Request, res: Response) => {
  try {
    const { nomComplet, telephone, categorieAbonne } = req.body;

    if (!req.body.password || !nomComplet || !telephone || !categorieAbonne) {
      return generateServerErrorCode(
        res,
        400,
        "",
        "Tous les champs oubligatoir ne sont pas renseigner"
      );
    }

    const userExiste = await myDataSource.getRepository(User).findOne({
      where: { telephone: telephone },
    });

    if (userExiste) {
      return generateServerErrorCode(
        res,
        400,
        "",
        "Un compte existe déjà avec ce numéro de téléphone " + telephone
      );
    }
    const role = await myDataSource.getRepository(Role).findOne({
      where: { id: 1 },
    });
    var user;
    // await myDataSource.manager.transaction(async (transactionalEntityManager) => {
    //     const abonne = await transactionalEntityManager.getRepository(Abonne).save({
    //         nomComplet, telephone, categorieAbonne,email:req.body.email,numeroNational:req.body.numeroNational
    //     })
    //     console.log(abonne,"abonne");
    //     user = await transactionalEntityManager.getRepository(User).save({
    //         role : role, nomComplet, telephone, password:await bcryptjs.hash(req.body.password, 12), abonne:abonne,email:req.body.email,numeroNational:req.body.numeroNational
    //     })
    // })
    const { password, ...data } = user;
    console.log(data, "data");

    // envoie de sms contenant le mot de passe
    // const result = replaceAndSend(16, abonne, abonne.telephone, password);
    // const response = sendverificationcode(telephone);
    return success(
      res,
      201,
      data,
      "Votre compte a été créé avec succès, un code de vérification a été envoyé par SMS sur votre numéro"
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Tous les champs obligatoire ne sont pas renseignés"
      );
    }
    if (error.code == "ER_DUP_ENTRY") {
      return generateServerErrorCode(
        res,
        400,
        error,
        "Un compte existe déjà avec ce email ou ce nom"
      );
    }
    return generateServerErrorCode(
      res,
      500,
      "",
      "L'abonné n'a pas pu être enregistré. Réessayez dans quelques instants."
    );
  }
};

export const ResetPasswordAbonner = async (req: Request, res: Response) => {
  req.body.telephone = req.body.telephone.replace(/\s/g, "");
  try {
    if (!req.body.password || !req.body.telephone) {
      return generateServerErrorCode(
        res,
        400,
        "",
        "Tous les champs oubligatoir ne sont pas renseigner"
      );
    }

    const userExiste = await myDataSource.getRepository(User).findOne({
      where: { telephone: req.body.telephone },
    });

    if (!userExiste) {
      return generateServerErrorCode(res, 400, "", "Ce compte n'existe pas");
    }
    myDataSource.getRepository(User).merge(userExiste, {
      password: await bcryptjs.hash(req.body.password, 12),
    });
    await myDataSource.getRepository(User).save(userExiste);

    // envoie de sms contenant le mot de passe
    // const result = replaceAndSend(16, abonne, abonne.telephone, password);
    return success(
      res,
      200,
      "data",
      "Votre mot de passe a été modifié avec succès"
    );
  } catch (error) {
    return generateServerErrorCode(
      res,
      500,
      "",
      "L'abonné n'a pas pu être enregistré. Réessayez dans quelques instants."
    );
  }
};

export const Login = async (req: Request, res: Response) => {
  try {
    if (!req.body.email || !req.body.password) {
      const message = "L'email et le mot de passe est une propriété requise.";
      return generateServerErrorCode(res, 400, "errors", message);
    }
    //const user = await myDataSource.getRepository(User).findOneBy({ email: req.body.email });
    const user = await myDataSource
      .getRepository(User)
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.role", "role")
      .leftJoinAndSelect("role.rolePermissions", "rolePermission")
      .leftJoinAndSelect("rolePermission.permission", "permission")
      .leftJoinAndSelect("user.marchand", "marchand")
      // .leftJoinAndSelect("user.agence", "agence")
      .where("user.email = :email", { email: req.body.email })
      .getOne();

    if (!user) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Les informations d'identification sont invalides"
      );
    }

    if (!user.statut) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Vous n'êtes pas autorisé à vous connecter. Veuillez contacter l'administrateur"
      );
    }

    if (user.role != null && user.role.id == 6) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Vous n'êtes pas autorisé à vous connecter. Veuillez contacter l'administrateur"
      );
    }

    if (!(await bcryptjs.compare(req.body.password, user.password))) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Les informations d'identification sont invalides"
      );
    }
    const accessToken = sign(
      { userId: user.id, userType: "staff" },
      config.jwt.accessToken
    );
    const refreshToken = sign(
      { userId: user.id, userType: "staff" },
      config.jwt.refreshToken
    );

    // console.log(accessToken,refreshToken)
    /* res.cookie('accessToken', accessToken, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000 //equivalent to 1 day
        });
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure:true,
            maxAge: 7 * 24 * 60 * 60 * 1000 //equivalent to 7 days
        })*/

    const { password, ...data } = user;
    const newdata = {
      user: data,
      token: accessToken,
      refreshToken,
    };
    //journal de connexion
    // const journal = new JournalConnexion();
    // journal.entityId = user.id.toString();
    // journal.userName = user.nomComplet;
    // journal.action = "Connexion";
    // myDataSource.getRepository(JournalConnexion).save(journal);
    return success(res, 200, newdata, "L'authentification réussit");
  } catch (error) {
    const message = `Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

// export function sendverificationcode(numero:string){
//     if (numero) {
//        client.verify.v2.services(process.env.SERVICE_ID).verifications
//        .create({
//            locale: 'fr',
//            to: numero,
//            channel:'sms'
//        }).then(data => {
//         var message ="La vérification est envoyée!";
//         return { message, numero, data}
//        }).catch(e=>{
//         return { message:"Le code n'a pas été envoyé", numero,data:e };
//        })
//     }else{
//         return { message:"Mauvais numéro de téléphone", numero }
//     }
// }
export const codeVerification = async (req: Request, res: Response) => {
  const telephone = req.body.telephone;
  const code = req.body.code;
  const verifyNumber = req.body.verifyNumber;
  const abonneId = req.body.abonneId;
  const userId = req.body.userId;
  console.log(verifyNumber, code, telephone, abonneId);
  // return await verification(telephone,code).then(data => {
  //     var accessToken ='';
  //     if(data.status == "approved") {
  //         if(verifyNumber == false || verifyNumber==null ){
  //              myDataSource.getRepository(Abonne).createQueryBuilder()
  //             .update({ verifyNumber:true })
  //             .where("id = :AbonneId", { AbonneId: abonneId })
  //             .execute();
  //         }
  //         if(abonneId) {
  //             accessToken = sign({ userId: userId, userType: 'abonne', abonneId: abonneId }, config.jwt.accessToken);
  //         }
  //         return res.status(200).json({ code:200,message:"L’utilisateur a été vérifié!",accessToken })
  //     }else {
  //         return generateServerErrorCode(res,400,"","L’utilisateur n'a pas été vérifié!")
  //     }
  // }).catch(e=>{
  //     const message = `Réessayez dans quelques instants.`
  //     return generateServerErrorCode(res,500,e,message)
  // });
};

export const sendVerificationCode = async (req: Request, res: Response) => {
  // const response = sendverificationcode(req.body.telephone)
  // if(response['data'].status=="pending") {
  //     return success(res,200,req.body,"Le code de vérification est envoyé sur le numéro "+req.body.telephone)
  // }else{
  //     return generateServerErrorCode(res,400,response['data'],response['message'])
  // }
};

export const SendResetPasswordCode = async (req: Request, res: Response) => {
  console.log("ALOOOOOOo");
  console.log(req.body);
  req.body.telephone = req.body.telephone.replace(/\s/g, "");
  try {
    if (!req.body.telephone) {
      const message = "Le numéro de téléphone est requise.";
      return generateServerErrorCode(res, 400, "errors", message);
    }
    const user = await myDataSource.getRepository(User).findOne({
      where: { telephone: req.body.telephone }, //, relations:{abonne:true}
    });

    if (!user) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Ce compte n'esixte pas"
      );
    }
    const { password, ...data } = user;
    // const response = await sendverificationcode(req.body.telephone)
    // if(response['data'].status == "pending") {
    //     return success(res,200,data,"Le code de vérification est envoyé sur le numéro "+req.body.telephone)
    // }else{
    //     return generateServerErrorCode(res,400,response['data'],"Une erreur est survenue lors de l'envoi du code")
    // }
  } catch (e) {
    const message = `Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, e, message);
  }
};

export const LoginAbonner = async (req: Request, res: Response) => {
  try {
    if (!req.body.telephone || !req.body.password) {
      const message =
        "Le numéro de téléphone et le mot de passe sont des propriétés requises.";
      return generateServerErrorCode(res, 400, "errors", message);
    }
    const abonne = await myDataSource.getRepository(User).findOne({
      where: { telephone: req.body.telephone }, //, relations:{abonne:true}
    });
    /*const abonne = await myDataSource.getRepository(User)
          .createQueryBuilder("user")
          .leftJoinAndSelect("user.abonne", "abonne")
          .leftJoinAndSelect("user.role", "role")
          .leftJoinAndSelect("role.rolePermissions", "rolePermission")
          .leftJoinAndSelect("rolePermission.permission", "permission")
          .where("user.telephone = :telephone", { telephone: req.body.telephone})
          .getOne();*/
    if (!abonne) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Les informations d'identification sont invalides"
      );
    }
    if (!(await bcryptjs.compare(req.body.password, abonne.password))) {
      return generateServerErrorCode(
        res,
        400,
        "Invalid Credentials",
        "Les informations d'identification sont invalides"
      );
    }
    // const accessToken = sign({ userId: abonne.id, userType: 'abonne' }, config.jwt.accessToken);
    // const refreshToken = sign({ userId: abonne.id, userType: 'abonne' }, config.jwt.refreshToken)
    const { password, ...data } = abonne;
    const newdata = data;
    /*{
            user:data,
            token:accessToken,
            refreshToken 
        }*/
    console.log(newdata, "newdatanewdatanewdatanewdatanewdata");
    // const response = await sendverificationcode(req.body.telephone)
    //  if(response.data.status == "pending") {
    //      return success(res,200,newdata,"L'authentification réussit, Le code de vérification est envoyé sur le numéro "+req.body.telephone)
    //  }else{
    //     //console.log(response,'onseresponseresponse');
    //     return generateServerErrorCode(res,400,response.data,response.message)
    // }
  } catch (error) {
    const message = `Réessayez dans quelques instants.`;
    return generateServerErrorCode(res, 500, error, message);
  }
};

export const RegisterPassport = async (req: Request, res: Response) => {
  try {
    const { nom, prenoms, telephone, email, sexe, password } = req.body;

    if (!email || !password || !nom || !prenoms || !telephone || !sexe) {
      return res.status(400).send({
        message: "Tous les champs oubligatoir ne sont pas renseigner",
      });
    }
    const user = await myDataSource.getRepository(User).findOne({
      where: {
        email: email,
      },
    });

    if (!user) {
      const newUser = await myDataSource.getRepository(User).save({
        nom,
        prenoms,
        telephone,
        email,
        sexe,
        password: await bcryptjs.hash(password, 12),
      });

      // Sign token
      const token = sign({ user: newUser.id }, config.jwt.accessToken, {
        expiresIn: 10000000,
      });
      const userToReturn = { ...newUser, ...{ token } };

      delete userToReturn.password;

      res.status(200).json(userToReturn);
    } else {
      generateServerErrorCode(
        res,
        403,
        "erreur d'enregistrement par e-mail",
        "L'UTILISATEUR EXISTE DÉJÀ"
      );
    }
  } catch (e) {
    generateServerErrorCode(
      res,
      500,
      e,
      "Quelque chose ne s'est pas bien passé"
    );
  }
};

export const LoginPassport = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await myDataSource
      .getRepository(User)
      .findOneBy({ email: email });
    if (user && user.email) {
      if (await bcryptjs.compare(password, user.password)) {
        // Sign token
        const accessToken = sign({ user: user.id }, config.jwt.accessToken, {
          expiresIn: 10000000,
        });
        const refreshToken = sign({ user: user.id }, "refresh_secret", {
          expiresIn: 24 * 60 * 60,
        });
        res.cookie("token", accessToken, {
          httpOnly: true,
          maxAge: 24 * 60 * 60 * 1000, //equivalent to 1 day
        });
        res.cookie("refreshToken", refreshToken, {
          httpOnly: true,
          maxAge: 7 * 24 * 60 * 60 * 1000, //equivalent to 7 days
        });
        const userToReturn = { ...user, ...{ accessToken } };

        // delete userToReturn.password;

        res.status(200).json(userToReturn);
      } else {
        generateServerErrorCode(
          res,
          403,
          "login password error",
          "login password error"
        );
      }
    } else {
      generateServerErrorCode(
        res,
        404,
        "login email error",
        "USER_DOES_NOT_EXIST"
      );
    }
  } catch (error) {
    return generateServerErrorCode(
      res,
      404,
      "login email error",
      "USER_DOES_NOT_EXIST"
    );
  }
};

export const AuthenticatedUser = async (req: Request, res: Response) => {
  try {
    // console.log(req.cookies);
    const accessToken = req.cookies["accessToken"];
    const payload: any = verify(accessToken, "access_secret");
    if (!payload) {
      return res.status(401).send({
        message: "Unauthenticated",
      });
    }

    const user = await myDataSource.getRepository(User).findOne({
      where: {
        id: payload.id,
      },
    });

    if (!user) {
      return res.status(401).send({
        message: "Unauthenticated",
      });
    }

    const { password, ...data } = user;
    res.send(data);
  } catch (e) {
    // console.log(e)
    return res.status(401).send({
      message: "Unauthenticated",
    });
  }
};

export const Refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies["refreshToken"];

    const payload: any = verify(refreshToken, config.jwt.refreshToken);

    if (!payload) {
      return res.status(401).send({
        message: "unauthenticated",
      });
    }

    const accessToken = sign(
      {
        user: payload.user,
      },
      "access_secret",
      { expiresIn: 60 * 60 }
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, //equivalent to 1 day
    });

    res.send({
      message: "success",
    });
  } catch (e) {
    return res.status(401).send({
      message: "unauthenticated",
    });
  }
};

export const verifyAuth = async (req: Request, res: Response) => {
  try {
    const api_token = req.body["api_token"];

    const payload: any = verify(api_token, config.jwt.accessToken);

    if (!payload) {
      return res.status(401).send({
        message: "unauthenticated",
      });
    }

    // const accessToken = sign({
    //     user: payload.user,
    // }, "access_secret", { expiresIn: 60 * 60 })

    // res.cookie('accessToken', accessToken, {
    //     httpOnly: true,
    //     maxAge: 24 * 60 * 60 * 1000 //equivalent to 1 day
    // });

    res.status(200).send({
      message: "success",
    });
  } catch (e) {
    return res.status(401).send({
      message: "unauthenticated",
    });
  }
};

export const Logout = async (req: Request, res: Response) => {
  // journaux de connexion/ deconnexion
  const journal = new JournalConnexion();
  if (typeof req.query.userId === "string") {
    journal.entityId = req.query.userId;
  }
  if (typeof req.query.userName === "string") {
    journal.userName = req.query.userName;
  }
  journal.action = "Déconnexion";
  myDataSource.getRepository(JournalConnexion).save(journal);

  res.cookie("accessToken", "", { maxAge: 0 });
  res.cookie("refreshToken", "", { maxAge: 0 });
  res.status(200).json({ message: "Vous etes deconnecté" });
};
