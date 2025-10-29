import {Response, Request} from "express";
import { Membre } from "../entity/membres";
import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { ValidationError, isArray, validate } from "class-validator";

export const getAllMembre= async (req: Request, res: Response) =>{
    try{
        const membreRepository= myDataSource.getRepository(Membre);
        const membres= await membreRepository.find();
        res.status(200).json(membres);
}catch(error){
    res.status(500).json({ message: "Erreur lors de la récupération des membres", error });
}
}

export const updateMembre= async (req: Request, res: Response) =>{
    try{
        const membre = await myDataSource.getRepository(Membre).findOne({
            where:{
                id: parseInt(req.params.id),
            },
        });
        if(!membre){
            return generateServerErrorCode(res, 400, "L'id n'existe pas", `Cet membre nexiste pas`);
        }
        if (req["files"]) {
        for (let i in req["files"]) {
            console.log("IIIIIIII", req["files"][i]);
            req.body[i] = req["files"][i][0].originalname;
        }
    }

    myDataSource.getRepository(Membre).merge(membre, req.body);
    const errors = await validate(membre);
            if (errors.length > 0) {
                const message = validateMessage(errors);
                return generateServerErrorCode(res, 400, errors, message);
            }

            await myDataSource.getRepository(Membre).update(membre.id, membre);
            const successMessage = `Le membre ${membre.id} a bien été modifié.`;
            return success(res, 200, membre, successMessage);
    }catch (error) {
        return generateServerErrorCode(res, 500, error, `Le membre n'a pas pu être modifié. Réessayez dans quelques instants.`);
    }
}

export const getMembre = async (req: Request, res: Response) =>{
    await myDataSource.getRepository(Membre).findOne({
        where: {
            id: parseInt(req.params.id),
        }
    })
    .then(membre =>{
        if (membre=== null) {
            const message= `Le membre demandé n'existe pas. Réessayez avec un autre identifiant .`
            return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
        }
        const message= `Le membre en question a bien été trouvé`
        return success(res, 200, membre, message);
        
    })
    .catch(error  => {
        const message = `Le membre n'a pas pu être récupéré. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
    })
}