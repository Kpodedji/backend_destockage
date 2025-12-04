import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets, getRepository } from "typeorm";
import { Contact } from "../entity/Contact";
import nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";

dotenv.config();

// export const AddContact= async (req: Request, res: Response)  =>{
//     const contactRepo= myDataSource.getRepository(Contact);
    
//     const { nomPrenom, email, objet, telephone, message }= req.body;
//     const contact= contactRepo.create({nomPrenom, email, objet, telephone, message});
//     const errors= await validate(contact)
//     if (errors.length > 0) {
//         const message = validateMessage(errors);
//         return generateServerErrorCode(res,400,errors,message)
//     }
//     await myDataSource.getRepository(Contact).save(contact)
//     .then(contact=> {
//         const message= `Le messagee à été bien envoyé`
//         return success(res,201, contact,message);

//     } )
//     .catch(error => {
//         const message = `Erreur lors de l'envoie du message. Réessayez dans quelques instants.`
//         return generateServerErrorCode(res,500,error,message);
//     })
// }

export const AddContact = async (req: Request, res: Response) => {
  const contactRepo = myDataSource.getRepository(Contact);
  const { nomPrenom, email, objet, telephone, message } = req.body;

  const contact = contactRepo.create({ nomPrenom, email, objet, telephone, message });
  const errors = await validate(contact);

  if (errors.length > 0) {
    const message = 'Données invalides. Veuillez vérifier les champs.';
    return generateServerErrorCode(res, 400, errors, message);
  }

  // 2. Transaction pour DB + Email
  const queryRunner = myDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Sauvegarde en base
    const savedContact = await queryRunner.manager.save(contact);

    // Configuration Nodemailer
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Envoi email à toi
    await transporter.sendMail({
      from: `"Formulaire" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_USER,
      replyTo: email,
      subject: `Nouveau message: ${objet}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #2c3e50;">Nouveau message de contact</h2>
          <hr>
          <p><strong>Nom :</strong> ${nomPrenom}</p>
          <p><strong>Email :</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Téléphone :</strong> ${telephone || 'Non renseigné'}</p>
          <p><strong>Objet :</strong> ${objet}</p>
          <hr>
          <h3>Message :</h3>
          <p style="background: #f8f9fa; padding: 15px; border-left: 4px solid #007bff; white-space: pre-wrap;">
            ${message}
          </p>
          <hr>
          <small style="color: #7f8c8d;">
            Envoyé le ${new Date().toLocaleString('fr-FR')} | ID: <strong>#${savedContact.id}</strong>
          </small>
        </div>
      `,
    });

    // Commit si tout est OK
    await queryRunner.commitTransaction();

    const successMsg = 'Message envoyé avec succès !';
    return success(res, 201, savedContact, successMsg);

  } catch (error: any) {
    // Rollback en cas d'erreur
    await queryRunner.rollbackTransaction();

    console.error('Erreur envoi contact:', error);
    const message = 'Échec de l\'envoi. Réessayez plus tard.';
    return generateServerErrorCode(res, 500, error, message);
  } finally {
    await queryRunner.release();
  }
};

/*export const getAllContact = async (req: Request, res: Response) => { 

    const reque = await myDataSource.getRepository(Contact)
        .createQueryBuilder('contact')
        .where("contact.deletedAt IS NULL")

    // if (searchQueries.length > 0) {
    //     reque.andWhere(new Brackets(qb => {
    //         qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` });
    //     }));
    // }

    reque.getMany() 
        .then((data) => {
            const message = 'La liste des contacts a bien été récupérée.';
            return success(res, 200, { data }, message);
        })
        .catch((error) => {
            const message = `La liste des contact n'a pas pu être récupérée. Réessayez dans quelques instants.`;
            return generateServerErrorCode(res, 500, error, message);
        });
};*/


export const getAllContact = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Contact);
    let reque = await myDataSource.getRepository(Contact)
    .createQueryBuilder('contact')
    .where("contact.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des contacts a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des contacts n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};