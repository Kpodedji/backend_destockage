import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { AdresseLivraison } from "../entity/AdresseLivraison";




export const createAdresseLivraison = async (req: Request, res: Response) => {
    const adresseLivraison = myDataSource.getRepository(AdresseLivraison).create(req.body);
    const errors = await validate(adresseLivraison)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(AdresseLivraison).save(adresseLivraison)
    .then(adresseLivraison => {
        const message = `L'adresse de livraison  ${req.body.id} a bien été créé.`
        return success(res,201, adresseLivraison,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cet adresse de livraison existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cet adresse de livraison existe déjà.')
        }
        const message = `L'adresse de livraison  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const getAllAdresseLivraison = async (req: Request, res: Response) => {
    await myDataSource.getRepository(AdresseLivraison).find({
        relations:{
            client:true,
            commandes:true
            
        }
    })
    .then((retour) => {
        const message = 'La liste des adresseLivraisons a bien été récupérée.';
        return success(res,200,{data:retour}, message);
    }).catch(error => {
        const message = `La liste des adresseLivraisons n'a pas pu être récupérée. Réessayez dans quelques instants.`
        //res.status(500).json({ message, data: error })
        return generateServerErrorCode(res,500,error,message)
    })
};
export const getAdressesLivraisonByUser = async (req: Request, res: Response) => {
    //console.log("IL Y A LES  LAIIIIIDSSSS ===> ", req.params.id)
    console.log("IL Y A LES  LAIIIIIDSSSS ===> ", req.body);
    await myDataSource.getRepository(AdresseLivraison)
    .createQueryBuilder("ad")
    .leftJoinAndSelect("ad.client","cl")
    .innerJoinAndSelect("cl.user","user")
    .innerJoinAndSelect("ad.pays","pays")
    .where("user.id = :userId",{userId: req.body.client})
    .getMany()
    .then(adresseLivraison => {
        const message = `Les adresses de livraison ont bien été trouvé.`;
        console.log("LES ADRESSES DE LIVRAISON ===> ", adresseLivraison);
        return success(res,200,adresseLivraison,message);
    })
    .catch(error => {
        const message = `L'adresse de livraison  n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getAdresseLivraison = async (req: Request, res: Response) => {
    await myDataSource.getRepository(AdresseLivraison).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            client:true,
            commandes:true
            
    },
    })
    .then(adresseLivraison => {
        if(adresseLivraison === null) {
          const message = `L'adresse de livraison demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `L'adresse de livraison a bien été trouvé.`
        return success(res,200,adresseLivraison,message);
    })
    .catch(error => {
        const message = `L'adresse de livraison  n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateAdresseLivraison = async (req: Request, res: Response) => {
    const adresseLivraison = await myDataSource.getRepository(AdresseLivraison).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            client:true,
            commandes:true
        },
    }
    )
    if (!adresseLivraison) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Cette adresse de livraison  existe déjà')
    }
    myDataSource.getRepository(AdresseLivraison).merge(adresseLivraison,req.body);
    const errors = await validate(adresseLivraison);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(AdresseLivraison).save(adresseLivraison).then(adresseLivraison => {
        const message = `L'adresse de livraison  ${adresseLivraison.id} a bien été modifié.`
        return success(res,200,adresseLivraison,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Cette adresse de livraison  existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Cette adresse de livraison  existe déjà')
        }
        const message = `L'adresse de livraison  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteAdresseLivraison = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('AdresseLivraison', parseInt(req.params.id));
    console.log("Befor delete AdresseLivraison", resultat);
    await myDataSource.getRepository(AdresseLivraison)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            client:true,
            commandes:true
           
        }
        })
    .then(adresseLivraison => {        
        if(adresseLivraison === null) {
          const message = `L'adresse de livraison demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Cette adresse de livraison est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Cette adresse de livraison   est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(AdresseLivraison).softRemove(adresseLivraison)
            .then(_ => {
                const message = `L'adresse de livraison  avec l'identifiant n°${adresseLivraison.id} a bien été supprimé.`;
                return success(res,200, adresseLivraison,message);
            })
        }
    }).catch(error => {
        const message = `L'adresse de livraison  n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}
