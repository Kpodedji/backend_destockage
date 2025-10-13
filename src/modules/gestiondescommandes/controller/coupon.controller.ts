import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, validate } from "class-validator";
import { Brackets } from "typeorm";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { Coupon } from "../entity/Coupon";
import { now } from "../../function.ts/function";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";



export const createCoupon = async (req: Request, res: Response) => {
    const cou = await myDataSource.getRepository(Coupon)
    .createQueryBuilder("c")
    .where("c.code = :code",{code:req.body.code})
    .andWhere("c.statut = 1")
    .getOne();
    if(cou){
        return generateServerErrorCode(res,400,"Erreur doublon","Un coupon avec ce code est toujours actif")
    }
    const coupon = myDataSource.getRepository(Coupon).create(req.body);
    const errors = await validate(coupon)
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    } 
    await myDataSource.getRepository(Coupon).save(coupon)
    .then(coupon => {
        const message = `Le coupon  ${req.body.code} a bien été créé.`
        return success(res,201, coupon,message);
    })
    .catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce coupon existe déjà.')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce coupon existe déjà.')
        }
        const message = `Le coupon  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

// export const getAllCoupon = async (req: Request, res: Response) => {
//     await myDataSource.getRepository(Coupon).find({
//         relations:{
//             commandes:true,
//         }
//     })
//     .then((retour) => {
//         const message = 'La liste des coupons a bien été récupérée.';
//         return success(res,200,{data:retour}, message);
//     }).catch(error => {
//         const message = `La liste des coupons n'a pas pu être récupérée. Réessayez dans quelques instants.`
//         //res.status(500).json({ message, data: error })
//         return generateServerErrorCode(res,500,error,message)
//     })
// };

export const getAllCoupon = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Coupon);
    let reque = await myDataSource.getRepository(Coupon)
    .createQueryBuilder('coupon')
    .where("coupon.deletedAt IS NULL");
    if (searchQueries.length > 0) {
        reque.andWhere(new Brackets(qb => {
            qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
        }));
    }
    reque.skip(startIndex)
    .take(limit)
    .getManyAndCount()
    .then(([data, totalElements]) => {
        const message = 'La liste des coupons a bien été récupéré.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res,200,{data, totalPages, totalElements, limit}, message);
    }).catch(error => {
        const message = `La liste des coupons n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getCoupon = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Coupon).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            commandes:true,
    },
    })
    .then(coupon => {
        if(coupon === null) {
          const message = `Le coupon demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message)
        }
        const message = `Le coupon a bien été trouvé.`
        return success(res,200,coupon,message);
    })
    .catch(error => {
        const message = `Le coupon  n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};

export const getCouponByCode = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Coupon)
    .createQueryBuilder('coupon')
    .where("coupon.code = :code", { code: req.params.code })
    .andWhere(":currentDate BETWEEN coupon.dateDebut AND coupon.dateFin", { currentDate: now() })
    .getOne()
    .then(coupon => {
        const message = `Le coupon a bien été trouvé.`
        return success(res,200,coupon,message);
    })
    .catch(error => {
        const message = `Le coupon  n'a pas pu être récupéré. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
};


export const updateCoupon = async (req: Request, res: Response) => {
    const coupon = await myDataSource.getRepository(Coupon).findOne(
       { 
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            commandes:true,
            
        },
    }
    )
    if (!coupon) {
        return generateServerErrorCode(res,400,"L'id n'existe pas",'Ce coupon existe déjà')
    }
    myDataSource.getRepository(Coupon).merge(coupon,req.body);
    const errors = await validate(coupon);
    if (errors.length > 0) {
        const message = validateMessage(errors);
        return generateServerErrorCode(res,400,errors,message)
    }
    await myDataSource.getRepository(Coupon).save(coupon).then(coupon => {
        const message = `Le coupon  ${coupon.id} a bien été modifié.`
        return success(res,200,coupon,message);
    }).catch(error => {
        if(error instanceof ValidationError) {
            return generateServerErrorCode(res,400,error,'Ce coupon existe déjà')
        }
        if(error.code == "ER_DUP_ENTRY") {
            return generateServerErrorCode(res,400,error,'Ce coupon existe déjà')
        }
        const message = `Le coupon  n'a pas pu être ajouté. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
        // res.status(500).json({ message, data: error }) 
    })
}

export const deleteCoupon = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Coupon', parseInt(req.params.id));
    await myDataSource.getRepository(Coupon)
    .findOne({
        where: {
            id: parseInt(req.params.id)
        },
        relations:{
            commandes:true,
            
        }
        })
    .then(coupon => {        
        if(coupon === null) {
          const message = `Le coupon  demandé n'existe pas. Réessayez avec un autre identifiant.`
          return generateServerErrorCode(res,400,"L'id n'existe pas",message);
        }

        if(resultat){
            const message = `Ce coupon  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
            return generateServerErrorCode(res,400,"Ce coupon  est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.",message);
        }else{
            myDataSource.getRepository(Coupon).softRemove(coupon)
            .then(_ => {
                const message = `Le coupon  avec l'identifiant n°${coupon.id} a bien été supprimé.`;
                return success(res,200, coupon,message);
            })
        }
    }).catch(error => {
        const message = `Le coupon  n'a pas pu être supprimé. Réessayez dans quelques instants.`
        return generateServerErrorCode(res,500,error,message)
    })
}

export const switchCoupon = async (req: Request, res: Response) => {
    try {
        const couponId = parseInt(req.params.id);
        const couponToUpdate = await myDataSource.getRepository(Coupon).findOneBy({ id: couponId });

        if (!couponToUpdate) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce coupon nexiste pas');
        }

        const cou = await myDataSource.getRepository(Coupon)
        .createQueryBuilder("c")
        .where("c.code = :code",{code:couponToUpdate.code})
        .andWhere("c.statut = 1")
        .andWhere("c.id != :id",{id:parseInt(req.params.id)})
        .getOne();
        if(cou && couponToUpdate.statut == false){
            return generateServerErrorCode(res,400,"Erreur doublon","Ce coupon ne peut pas être activé")
        }

        couponToUpdate.statut = !couponToUpdate.statut;
        await myDataSource.getRepository(Coupon).save(couponToUpdate);

        const statusMessage = couponToUpdate.statut ? 'activé' : 'désactivé';
        const successMessage = `Le coupon a bien été ${statusMessage}.`;
        return success(res, 200, couponToUpdate, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le coupon n'a pas pu être mis à jour. Réessayez dans quelques instants.`);
    }
}
