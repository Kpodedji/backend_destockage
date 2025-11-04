import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets, getRepository } from "typeorm";
import { Contact } from "../entity/Contact";


export const AddContact= async (req: Request, res: Response)  =>{
    const contactRepo= myDataSource.getRepository(Contact);
    
    const { nomPrenom, email, objet, telephone, message }= req.body;
    const contact= contactRepo.create({nomPrenom, email, objet, telephone, message});
    const errors= await validate(contact)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Contact).save(contact)
    .then(contact=> {
        const message= `Le messagee à été bien envoyé`
        return success(res,201, contact,message);

    } )
    .catch(error => {
        const message = `Erreur lors de l'envoie du message. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message);
    })
}


export const getAllContact = async (req: Request, res: Response) => { 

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
};
