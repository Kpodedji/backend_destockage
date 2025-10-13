import { myDataSource } from "../../../configs/data-source";
import { generateServerErrorCode, success, validateMessage } from "../../../configs/response";
import { Request, Response } from "express";
import { ValidationError, isArray, validate } from "class-validator";
import { Brackets, Repository, getRepository } from "typeorm";
import { Produit } from "../entity/Produit";
import { checkRelationsOneToMany } from "../../../configs/checkRelationsOneToManyBeforDelete";
import { paginationAndRechercheInit } from "../../../configs/paginationAndRechercheInit";
import { Media } from "../../gestiondesarticles/entity/Media";
import { Promotion } from "../entity/Promotion";
import { Categorie } from "../entity/Categorie";
import { Marque } from "../entity/Marque";
import { Collection } from './../entity/Collection';
import { User } from "../../gestiondesutilisateurs/entity/user.entity";
import { Contrat } from "../../gestiondescontrats/entity/Contrat";
import { decryptage, deleteFile } from "../../../configs/function";
import {ProduitCategorie} from "../entity/ProduitCategorie";
import { preserveBooleanProperties } from "../../function.ts/boolean";
import { convertStringToBoolean } from "../../function.ts/function";




export const updateProduit = async (req: Request, res: Response) => {
    try {
        const produitRepository = myDataSource.getRepository(Produit);
        const produit = await produitRepository.findOneBy({ id: parseInt(req.params.id) });
        if (!produit) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce produit existe déjà');
        }
        if (req["files"]) {
            for (let i in req["files"]) {
                req.body[req["files"][i][0].fieldname] = req["files"][i][0].originalname;
            }
        }
        let lesfichiers: any[] = [];
        if (req["files"]["autreFichier[]"] && req["files"]["autreFichier[]"].length > 0) {
            lesfichiers = req["files"]["autreFichier[]"];
        }

        const nouvelIm = req.body.urlImage;
        const ancienneIm = produit.urlImage;

        var prod = null;
        var prodId = parseInt(req.params.id);
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            // Utiliser transactionalEntityManager pour merge et save
            const prodMerge = transactionalEntityManager.merge(Produit, produit, req.body);
            const errors = await validate(prodMerge);

            if (errors.length > 0) {
                const message = validateMessage(errors);
                return generateServerErrorCode(res, 400, errors, message);
            }
            prod = await transactionalEntityManager.update(Produit, produit.id, prodMerge);

            if (nouvelIm && nouvelIm != "" && nouvelIm != ancienneIm) {
                const media = await transactionalEntityManager.getRepository(Media)
                    .createQueryBuilder("me")
                    .leftJoinAndSelect("me.fproduit", "fpdo")
                    .where(`fpdo.id = :id`, { id: req.params.id })
                    .getOne();

                // Modification de l'image au lieu de la supprimer
                if (req["files"]["urlImage"]) {
                    const file = req["files"]["urlImage"][0];
                    const element = {
                        produit: produit,
                        fproduit: produit,
                        name: file.originalname,
                        ext: file.originalname.split(".").pop(),
                        formats: file.mimetype,
                        mime: file.mimetype,
                        type: "Image",
                        size: file.size,
                        description: file.filename,
                        url: file.path,
                    };

                    if (media) {
                        await transactionalEntityManager.update(Media, media.id, element);
                    } else {
                        const newMedia = transactionalEntityManager.create(Media, element);
                        await transactionalEntityManager.save(Media, newMedia);
                    }
                }
                await deleteFile("uploads/Produits", ancienneIm);
            }
            if (lesfichiers.length > 0) {
                const lesMedias: Media[] = [];
                for (let fil of lesfichiers) {
                    let type = "Autre";
                    const fileExtension = fil.originalname.split('.').pop().toLowerCase();
                    if (["jpg", "jpeg", "png", "gif", "bmp", "svg", "tiff", "webp", "ico", "psd"].includes(fileExtension)) {
                        type = "Image";
                    } else if (["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma", "aiff", "ape", "midi"].includes(fileExtension)) {
                        type = "Audio";
                    } else if (["mp4", "avi", "mkv", "mov", "wmv", "flv", "webm", "mpeg", "m4v", "3gp"].includes(fileExtension)) {
                        type = "Vidéo";
                    } else if (["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp"].includes(fileExtension)) {
                        type = "Document";
                    }
                    const media = new Media();
                    media.produit = produit;
                    media.name = fil.originalname;
                    media.ext = fileExtension;
                    media.formats = fil.mimetype;
                    media.mime = fil.mimetype;
                    media.type = type;
                    media.size = fil.size;
                    media.description = fil.filename;
                    media.url = fil.path;
                    lesMedias.push(media);
                }
                await transactionalEntityManager.getRepository(Media).save(lesMedias);
            }
            
        });

        const successMessage = `Le produit ${prod.id} a bien été modifié.`;
        return success(res, 200, prod, successMessage);

    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le produit n'a pas pu être modifié. Réessayez dans quelques instants.`);
    }

}

export const createProduit = async (req: Request, res: Response) => {
    try {
        if (req["files"]) {
            for (let i in req["files"]) {
                req.body[i] = req["files"][i][0].originalname;
            }
        }

        let lesfichiers: any[] = [];
        if (req["files"]["autreFichier[]"] && req["files"]["autreFichier[]"].length > 0) {
            lesfichiers = req["files"]["autreFichier[]"];
        }

        const userRepository = myDataSource.getRepository(User);
        const contratRepository = myDataSource.getRepository(Contrat);
        const produitRepository = myDataSource.getRepository(Produit);
        // const { userId } = req.body;
        const boolMarchand = req.body.estMarchand === "true";

        if (boolMarchand) {
            const userConnecte = await userRepository.findOne({
                where: { id: req.body.userCreation },
                relations: ["marchand"]
            });

            if (!userConnecte) {
                return res.status(404).json({ message: "Utilisateur non trouvé." });
            }

            if (!userConnecte.estMarchand) {
                return res.status(403).json({ message: "Cet utilisateur n'est pas un marchand." });
            }

            const marchandId = userConnecte.marchand.id;
            const contrat = await contratRepository.findOne({
                where: { marchand: { id: marchandId } }
            });

            if (!contrat) {
                return res.status(404).json({ message: "Contrat non trouvé pour ce marchand." });
            }

            const produitMax = contrat.produitMax;
            const produitCount = await produitRepository.count({
                where: { marchand: { id: marchandId } }
            });

            if (produitCount >= produitMax) {
                return res.status(400).json({
                    message: `Le nombre maximal de produit (${produitMax}) a été atteint.`
                });
            }
        }

        const produit = myDataSource.getRepository(Produit).create(req.body);
        const errors = await validate(produit);
        if (errors.length > 0) {
            const message = errors.map(error => Object.values(error.constraints || {}).join(', ')).join(', ');
            return generateServerErrorCode(res, 400, errors, message);
        }

        // let prod: Produit | null = null;
        var prod: any = null;

        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            prod = await transactionalEntityManager.getRepository(Produit).save(produit);
            if (req["files"]["urlImage"]) {
                const file = req["files"]["urlImage"][0];
                const fmedia = new Media();
                fmedia.produit = prod;
                fmedia.fproduit = prod;
                fmedia.name = file.originalname;
                fmedia.ext = file.originalname.split(".").pop();
                fmedia.formats = file.mimetype;
                fmedia.mime = file.mimetype;
                fmedia.type = "Image";
                fmedia.size = file.size;
                fmedia.description = file.filename;
                fmedia.url = file.path;
                await transactionalEntityManager.getRepository(Media).save(fmedia);
            }

            const lesMedias: Media[] = [];
            for (let fil of lesfichiers) {
                let type = "Autre";
                const fileExtension = fil.originalname.split('.').pop().toLowerCase();
                if (["jpg", "jpeg", "png", "gif", "bmp", "svg", "tiff", "webp", "ico", "psd"].includes(fileExtension)) {
                    type = "Image";
                } else if (["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma", "aiff", "ape", "midi"].includes(fileExtension)) {
                    type = "Audio";
                } else if (["mp4", "avi", "mkv", "mov", "wmv", "flv", "webm", "mpeg", "m4v", "3gp"].includes(fileExtension)) {
                    type = "Vidéo";
                } else if (["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp"].includes(fileExtension)) {
                    type = "Document";
                }
                const media = new Media();
                media.produit = prod;
                media.name = fil.originalname;
                media.ext = fileExtension;
                media.formats = fil.mimetype;
                media.mime = fil.mimetype;
                media.type = type;
                media.size = fil.size;
                media.description = fil.filename;
                media.url = fil.path;
                lesMedias.push(media);
            }

            await transactionalEntityManager.getRepository(Media).save(lesMedias);

            if (req.body.categories && Array.isArray(req.body.categories) && req.body.categories.length > 0) {
                const insertProductCategoriesQuery = `
                    INSERT INTO product_categories (produitId, categorieId)
                    VALUES ${req.body.categories.map((categorieId: number) => `(${prod.id}, ${categorieId})`).join(', ')};
                `;
                await transactionalEntityManager.query(insertProductCategoriesQuery);
            }
            if (req.body.marque) {
                const insertProductMarqueQuery = `
                    INSERT INTO products_brands (produitId, marqueId)
                    VALUES (${prod.id}, ${req.body.marque})
                `;
                await transactionalEntityManager.query(insertProductMarqueQuery);
            }
        });

        const message = `Le produit a bien été créé.`;
        return success(res, 201, prod, message);
    } catch (error) {
        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Ce produit existe déjà');
        }
        if (error.code === "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'Ce produit existe déjà');
        }
        const message = `Le produit n'a pas pu être ajouté. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const getAllProduit = async (req: Request, res: Response) => {
    const { page, limit, searchTerm, startIndex, searchQueries } = paginationAndRechercheInit(req, Produit);
    const userId = req.headers['userid'];

    if (!userId) {
        return res.status(400).json({ message: "ID de l'utilisateur connecté non fourni." });
    }

    try {
        const userRepository = myDataSource.getRepository(User);
        const userConnecte = await userRepository.findOne({
            where: { id: Number(userId) },
            relations: ["marchand"]
        });

        if (!userConnecte) {
            return res.status(404).json({ message: "Utilisateur non trouvé." });
        }

        let reque = await myDataSource.getRepository(Produit)
            .createQueryBuilder('produit')
            .leftJoinAndSelect("produit.categories", "categories")
            .leftJoinAndSelect("produit.model", "model")
            .leftJoinAndSelect("produit.couleur", "couleur")
            // .leftJoinAndSelect("produit.poids", "poids")
            .leftJoinAndSelect("produit.taille", "taille")
            .leftJoinAndSelect("produit.marchand", "marchand")
            .leftJoinAndSelect("produit.collections", "collections")
            .where("produit.deletedAt IS NULL");

        if (userConnecte.estMarchand) {
            reque.andWhere("produit.marchandId = :marchandId", { marchandId: userConnecte.marchand.id });
        }

        if (searchQueries.length > 0) {
            reque.andWhere(new Brackets(qb => {
                qb.where(searchQueries.join(' OR '), { keyword: `%${searchTerm}%` })
            }));
        }

        if (parseInt(req.query.limit as string) > 0) {
            reque.skip(startIndex);
            reque.take(limit);
        }
        if (limit > 0) {
            reque.take(limit);
        }

        const [data, totalElements] = await reque.skip(startIndex)
            .take(limit)
            .getManyAndCount();

        const message = 'La liste des produits a bien été récupérée.';
        const totalPages = Math.ceil(totalElements / limit);
        return success(res, 200, { data, totalPages, totalElements, limit }, message);
    } catch (error) {
        const message = `Erreur lors de la récupération de l'utilisateur connecté. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};


export const getSimilarProduct = async (req: Request, res: Response) => {
    const produitRepository: Repository<Produit> = myDataSource.getRepository(Produit);

    const lesCategories = req.params.idProduit;
    var limit = null;
    if (req.headers) {
        limit = req.headers["limit"];
    }

    try {
        var queryBuilder = produitRepository.createQueryBuilder("p")
            .leftJoinAndSelect("p.categories", "categories")
            .leftJoinAndSelect("p.model", "model")
            .leftJoinAndSelect("p.couleur", "couleur")
            .leftJoinAndSelect("p.promotions", "promotions")
            .leftJoinAndSelect("p.collections", "collections")
            .leftJoinAndSelect("p.brands", "brands")
            .leftJoinAndSelect("p.thumbnail", "thumbnail")
            .leftJoinAndSelect("p.marchand", "stores")
            .leftJoinAndSelect("p.images", "images")
            .where("p.statut = :status", { status: true })
            .andWhere(`categories.id IN ${lesCategories}`);

        if (limit) {
            queryBuilder = queryBuilder.take(10);
        }

        const result = await queryBuilder.getMany();
        return res.status(200).json(result);
    } catch (error) {
        console.error("ERRRR ==> ", error)
    }
}


export const getAllImageProduit = async (req: Request, res: Response) => {
    const produitId = decryptage(req.params.cle);

    try {
        var mediaFiles = [];
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            mediaFiles = await transactionalEntityManager.getRepository(Media)
                .createQueryBuilder("m")
                .leftJoinAndSelect("m.produit", "pr")
                .leftJoinAndSelect("m.fproduit", "th")
                .where(`pr.id = ${produitId}`)
                .andWhere("th.id IS NULL")
                .getMany();
        }).then((medias) => {
            return res.status(200).json(mediaFiles);
        })
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la récupération des fichiers" });
    }
}

async function fetchProducts(req: Request, res: Response) {
    const produitRepository: Repository<Produit> = myDataSource.getRepository(Produit);
    try {
        let queryBuilder = produitRepository.createQueryBuilder("p")
            .leftJoinAndSelect("p.categories", "categories")
            .leftJoinAndSelect("p.model", "model")
            .leftJoinAndSelect("p.couleur", "couleur")
            .leftJoinAndSelect("p.promotions", "promotions")
            .leftJoinAndSelect("p.collections", "collections")
            .leftJoinAndSelect("p.brands", "brands")
            .leftJoinAndSelect("p.thumbnail", "thumbnail")
            .leftJoinAndSelect("p.marchand", "stores")
            .leftJoinAndSelect("p.images", "images");

        if (req.query.id) {
            var keyId;
            if (isArray(req.query.id)) {
                keyId = req.query.id.join(',');
            } else {
                keyId = req.query.id;
            }
            queryBuilder = queryBuilder.andWhere(`p.id in (${keyId})`)
        }

        if (req.query.brands) {
            // req.query.brands.
        }

        if (req.query._limit && req.query._start) {
            if (parseInt(req.query._limit.toString()) >= 0 && parseInt(req.query._start.toString()) >= 0) {
                queryBuilder = queryBuilder.skip(parseInt(req.query._start.toString()));
                queryBuilder = queryBuilder.take(parseInt(req.query._limit.toString()));
            }
        }

        if (req.query.categorie && req.query.categorie != "null") {
            queryBuilder = queryBuilder.andWhere("categories.id = :categorie", { categorie: `${parseInt((req.query.categorie).toString())}` });
        }

        if (req.query.title_contains) {
            queryBuilder = queryBuilder.andWhere("(p.title LIKE :keyword OR p.smallDescription LIKE :keyword)", { keyword: `%${req.query.title_contains}%` });
        }

        if (req.query.price_gt && req.query.price_lt) {
            queryBuilder = queryBuilder.andWhere("((p.price BETWEEN :debut AND :fin) OR (p.sale_price BETWEEN :debut AND :fin))", { debut: req.query.price_g ? req.query.price_g : 0, fin: req.query.price_lt ? req.query.price_lt : 0 });
        }

        queryBuilder = queryBuilder.andWhere("p.statut = 1")

        const result = await queryBuilder.getMany();
        return result;
    } catch (error) {
        console.error("ERRRR ==> ", error)
    }
}


export const getCollectionsBySlugs = async (req: Request, res: Response) => {
    try {
        let queryBuilder = myDataSource.getRepository(Collection).createQueryBuilder("c")
            .leftJoinAndSelect("c.products", "p")
            .leftJoinAndSelect("p.categories", "categories")
            .leftJoinAndSelect("p.model", "model")
            .leftJoinAndSelect("p.couleur", "couleur")
            .leftJoinAndSelect("p.promotions", "promotions")
            .leftJoinAndSelect("p.brands", "brands")
            .leftJoinAndSelect("p.thumbnail", "thumbnail")
            .leftJoinAndSelect("p.marchand", "stores")
            .leftJoinAndSelect("p.images", "images");

        if (req.query.slug) {
            var keyId;
            if (isArray(req.query.slug)) {
                keyId = req.query.slug.join(',');
            } else {
                keyId = req.query.slug;
            }
            queryBuilder.andWhere(`c.slug in (${keyId})`)
        }

        queryBuilder.andWhere("p.statut = :status", { status: true })

        // if (req.query.slug) {
        //     queryBuilder = queryBuilder.where("c.slug = :slug", { slug: req.query.slug });
        // }
        const result = await queryBuilder.getMany();
        return res.status(200).json(result)
    } catch (error) {
        console.error("ERRRR ==> ", error)
    }
}

export const getShopProduits = async (req: Request, res: Response) => {
    await fetchProducts(req, res)
        .then((liste) => {
            const message = 'La liste de boutique a bien été récupérée.';
            // return success(res, 200, { data: liste }, message);
            res.status(200).json(liste)
        }).catch(error => {
            const message = `La liste de boutique n'a pas pu être récupérée. Réessayez dans quelques instants.`
            //res.status(500).json({ message, data: error })
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const MiseAjour = async (req: Request, res: Response) => {
    try {
        const liste = await fetchProducts(req, res);
        if (liste.length > 0) {
            var lesMedias = [];
            var idproduits = [];
            var editproduits: Produit[];
            for (var prod of liste) {
                if (prod.marchand) {
                    prod.vendor = (prod.marchand.raisonSocial) ? prod.marchand.raisonSocial : prod.marchand.nom + prod.marchand.prenom;
                    editproduits.push(prod);
                }
            }
            await myDataSource.getRepository(Produit).save(editproduits);
        }
        return res.status(200).json(liste)
    } catch (error) {
        const message = `La liste de boutique n'a pas pu être récupérée. Réessayez dans quelques instants.`
        //res.status(500).json({ message, data: error })
        return generateServerErrorCode(res, 500, error, message)
    }
};

export const countProduits = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Produit).countBy({
        statut: true
    })
        .then(produit => {
            if (produit === null) {
                const message = `Le produit demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
            }
            const message = `Le produit a bien été trouvée.`
            // return success(res, 200, produit, message);
            res.status(200).json(produit)
        })
        .catch(error => {
            const message = `Le produit n'a pas pu être récupérée. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const getBrands = async (req: Request, res: Response) => {
    var queryBuilder = await myDataSource.getRepository(Marque).createQueryBuilder("m")
        .leftJoinAndSelect("m.products", "p")
        .leftJoinAndSelect("p.categories", "categories")
        .leftJoinAndSelect("p.model", "model")
        .leftJoinAndSelect("p.couleur", "couleur")
        .leftJoinAndSelect("p.promotions", "promotions")
        .leftJoinAndSelect("p.brands", "brands")
        .leftJoinAndSelect("p.thumbnail", "thumbnail")
        .leftJoinAndSelect("p.marchand", "stores")
        .leftJoinAndSelect("p.images", "images");
    if (req.query.slug) {
        var keyId;
        if (isArray(req.query.slug)) {
            keyId = req.query.slug.join(',');
        } else {
            keyId = req.query.slug;
        }
        queryBuilder.andWhere(`m.slug in (${keyId})`)
    }

    queryBuilder.andWhere("p.statut = :status", { status: true })
    if (req.query._limit && req.query._start) {
        if (parseInt(req.query._limit.toString()) >= 0 && parseInt(req.query._start.toString()) >= 0) {
            queryBuilder.skip(parseInt(req.query._start.toString()));
            queryBuilder.take(parseInt(req.query._limit.toString()));
        }
    }

    // await myDataSource.getRepository(Marque).find({
    //     relations: {
    //        products:{
    //         categories: true,
    //         brands:true,
    //         model: true,
    //         couleur: true,
    //         taille: true,
    //         collections: true,
    //         marchand: true,
    //         images:true,
    //         thumbnail:true
    //        }
    //     },
    // })
    queryBuilder.getMany().then(produit => {
        if (produit === null) {
            const message = `Le produit demandé n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
        }
        const message = `Le produit a bien été trouvée.`;
        //return success(res, 200, produit, message);
        res.status(200).json(produit)
    })
        .catch(error => {
            const message = `Le produit n'a pas pu être récupérée. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const getProductsByCategory = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Categorie).find({
        relations: {
            products: {
                categories: true,
                brands: true,
                model: true,
                couleur: true,
                taille: true,
                collections: true,
                marchand: true,
                images: true,
                thumbnail: true
            }
        },
    }).then(produit => {
        if (produit === null) {
            const message = `Le produit demandé n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
        }
        const message = `Le produit a bien été trouvée.`
        return res.status(200).json(produit)
        // return success(res, 200, produit, message);
    })
        .catch(error => {
            const message = `Le produit n'a pas pu être récupérée. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const getProductsById = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Produit).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            categories: true,
            brands: true,
            model: true,
            couleur: true,
            taille: true,
            collections: true,
            marchand: {
                secteurActivite: true,
            },
            images: true,
            thumbnail: true
        },
    })
        .then(produit => {
            if (produit === null) {
                const message = `Le produit demandé n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
            }
            const message = `Le produit a bien été trouvée.`
            return res.status(200).json(produit)
        })
        .catch(error => {
            const message = `Le produit n'a pas pu être récupérée. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
};

export const getProduit = async (req: Request, res: Response) => {
    await myDataSource.getRepository(Produit).findOne({
        where: {
            id: parseInt(req.params.id),
        },
        relations: {
            categories: true,
            brands: true,
            model: true,
            couleur: true,
            taille: true,
            collections: true,
            marchand: true,
            images: true,
            thumbnail: true,
            avis: true
        },
    }).then(produit => {
        if (produit === null) {
            const message = `Le produit demandé n'existe pas. Réessayez avec un autre identifiant.`
            return generateServerErrorCode(res, 400, "L'id n'existe pas", message)
        }
        const message = `Le produit a bien été trouvée.`
        return success(res, 200, produit, message);
    }).catch(error => {
        const message = `Le produit n'a pas pu être récupérée. Réessayez dans quelques instants.`
        return generateServerErrorCode(res, 500, error, message)
    })
};

export const getCategoriesNotIn = async (req: Request, res: Response) => {
    try {
        const produitId = req.params.produitId;

        const produitCategories = await myDataSource
            .query(`
                SELECT c.id, c.name
                FROM categorie c
                LEFT JOIN product_categories pc ON c.id = pc.categorieId
                WHERE pc.produitId = ?
            `, [produitId]);

        const toutesLesCategories = await myDataSource
            .query(`
                SELECT *
                FROM categorie
            `);

        const categoriesNonAssociees = toutesLesCategories.filter(cat =>
            !produitCategories.some((pc: any) => pc.id === cat.id)
        );

        const message = 'Les catégories non attribuées ont été récupérées avec succès.';
        return res.status(200).json({
            success: true,
            data: categoriesNonAssociees,
            message: message,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des catégories non attribuées :', error);
        const message = `Les catégories non attribuées n'ont pas pu être récupérées. Réessayez dans quelques instants.`;
        return res.status(500).json({
            success: false,
            message: message,
        });
    }
};

export const getAllMediaInProduit = async (req: Request, res: Response) => {
    const produitId = parseInt(req.params.id);

    if (isNaN(produitId)) {
        return res.status(400).json({ message: "L'ID du produit fourni n'est pas valide." });
    }

    try {
        const produitWithMedias = await myDataSource.getRepository(Produit).findOne({
            where: { id: produitId },
            relations: { images: true },
        });

        if (!produitWithMedias) {
            return res.status(404).json({ message: "Produit non trouvé." });
        }

        const images = produitWithMedias.images;
        const message = 'La liste des médias a bien été récupérée.';
        return res.status(200).json({ data: images, message });
    } catch (error) {
        const message = `La liste des médias n'a pas pu être récupérée. Réessayez dans quelques instants.`;
        return res.status(500).json({ message, data: error.toString() });
    }
};

export const createProduitCategorie = async (req: Request, res: Response) => {
    const { produitId, categories } = req.body;

    if (!categories || !Array.isArray(categories) || categories.length === 0) {
        return generateServerErrorCode(res, 400, "Aucune liste de catégorie fournie", "Aucune liste de catégorie");
    }

    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const insertProductCategoriesQuery = `
                INSERT INTO product_categories (produitId, categorieId)
                VALUES ${categories.map((categorieId: number) => `(${produitId}, ${categorieId})`).join(',')}; `;
            await transactionalEntityManager.query(insertProductCategoriesQuery);
        });

        const message = `Les catégories du produit ont été mises à jour avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produite lors de la sauvegarde des catégories de produit :', error);

        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Une erreur de validation est survenue');
        }
        if (error.code === "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'La relation produit-categorie existe déjà');
        }

        const message = `Les catégories du produit n'ont pas pu être mises à jour. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const deleteProduitCategorie = async (req: Request, res: Response) => {
    const { produitId, categorieId } = req.params;
    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const deleteProductCategoryQuery = `
                DELETE FROM product_categories
                WHERE produitId = ? AND categorieId = ?;
            `;
            await transactionalEntityManager.query(deleteProductCategoryQuery, [produitId, categorieId]);
        });

        const message = `La catégorie du produit a été supprimée avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produite lors de la suppression de la catégorie du produit :', error);

        const message = `La catégorie du produit n'a pas pu être supprimée. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const getCollectionsNotFor = async (req: Request, res: Response) => {
    try {
        const produitId = req.params.produitId;

        const collectionProduits = await myDataSource
            .query(`
                SELECT c.id, c.name
                FROM collection c
                LEFT JOIN collection_products cp ON c.id = cp.produitId
                WHERE cp.produitId = ?
            `, [produitId]);

        const toutesLesCollections = await myDataSource
            .query(`
                SELECT *
                FROM collection
                WHERE collection.deletedAt is NULL
            `);

        const collectionsNonAssocies = toutesLesCollections.filter(prod =>
            !collectionProduits.some((cp: any) => cp.id === prod.id)
        );

        const message = 'Les collections non attribués ont été récupérés avec succès.';
        return res.status(200).json({
            success: true,
            data: collectionsNonAssocies,
            message: message,
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des produits non attribués :', error);
        const message = `Les collections non attribués n'ont pas pu être récupérés. Réessayez dans quelques instants.`;
        return res.status(500).json({
            success: false,
            message: message,
        });
    }
};

export const createProduitCollection = async (req: Request, res: Response) => {
    const { produitId, collections } = req.body;

    if (!collections || !Array.isArray(collections) || collections.length === 0) {
        return generateServerErrorCode(res, 400, "Aucune liste de collections fournie", "Aucune liste de collections");
    }

    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const insertCollectionProduitsQuery = `
                INSERT INTO collection_products (collectionId, produitId)
                VALUES ${collections.map((collectionId: number) => `(${collectionId}, ${produitId})`).join(',')};
            `;
            await transactionalEntityManager.query(insertCollectionProduitsQuery);
        });

        const message = `Le produit a été ajouté dans la collection avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produite lors de la sauvegarde des produits de la collection :', error);

        if (error instanceof ValidationError) {
            return generateServerErrorCode(res, 400, error, 'Une erreur de validation est survenue');
        }
        if (error.code === "ER_DUP_ENTRY") {
            return generateServerErrorCode(res, 400, error, 'La relation collection-produit existe déjà');
        }

        const message = `Les produits de la collection n'ont pas pu être mis à jour. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const deleteCollectionProduit = async (req: Request, res: Response) => {
    const { collectionId, produitId } = req.params;
    try {
        await myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const deleteCollectionProduitQuery = `
                DELETE FROM collection_products
                WHERE collectionId = ? AND produitId = ?;
            `;
            await transactionalEntityManager.query(deleteCollectionProduitQuery, [collectionId, produitId]);
        });

        const message = `Le produit de la collection a été supprimé avec succès.`;
        return success(res, 200, null, message);
    } catch (error) {
        console.error('Une erreur s\'est produite lors de la suppression du produit de la collection :', error);

        const message = `Le produit de la collection n'a pas pu être supprimé. Réessayez dans quelques instants.`;
        return generateServerErrorCode(res, 500, error, message);
    }
};

export const deleteProduit = async (req: Request, res: Response) => {
    const resultat = await checkRelationsOneToMany('Produit', parseInt(req.params.id));
    await myDataSource.getRepository(Produit)
        .findOne({
            where: {
                id: parseInt(req.params.id)
            },
            // relations:{
            //     categorie:true
            relations: {
                categories: true

            }

        })
        .then(produit => {
            if (produit === null) {
                const message = `Le produit demandée n'existe pas. Réessayez avec un autre identifiant.`
                return generateServerErrorCode(res, 400, "L'id n'existe pas", message);
            }
            if (resultat) {
                const message = `Ce produit est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`
                return generateServerErrorCode(res, 400, "Ce produit est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.", message);
            } else {
                myDataSource.getRepository(Produit).softRemove(produit)
                    .then(_ => {
                        const message = `Le produit avec l'identifiant n°${produit.id} a bien été supprimée.`;
                        return success(res, 200, produit, message);
                    })
            }
        }).catch(error => {
            const message = `Le produit n'a pas pu être supprimée. Réessayez dans quelques instants.`
            return generateServerErrorCode(res, 500, error, message)
        })
}

export const startProduitPromo = async (req: Request, res: Response) => {
    const { produitId, is_sale, sale_price } = req.body;

    try {
        const produitRepository = myDataSource.getRepository(Produit);
        const promotionRepository = myDataSource.getRepository(Promotion);

        const produit = await produitRepository.findOne({ where: { id: produitId } });

        if (!produit) {
            return res.status(404).json({ message: 'Produit non trouvé' });
        }

        if (!is_sale) {
            const originalPrice = produit.price;

            produit.sale_price = sale_price;
            produit.is_sale = true;

            if (produit.sale_price > originalPrice) {
                return res.status(400).json({ message: 'Le prix de promotion ne doit pas être plus grand que le prix d\'origine' });
            }

            await produitRepository.save(produit);

            const promotion = new Promotion();
            promotion.produit = produit;
            promotion.price = originalPrice;
            promotion.sale_price = sale_price;
            promotion.dateDebut = new Date();
            await promotionRepository.save(promotion);

            const message = 'Promotion effectuée avec succès.';
            return success(res, 200, { produit, promotion }, message);

        } else {
            return res.status(400).json({ message: 'Le produit est déjà en promotion' });
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour du produit:', error);
        return res.status(500).json({ message: 'Erreur serveur' });
    }
};

// export const endProduitPromo = async (req: Request, res: Response) => {
//     const { produitId } = req.body;

//     try {
//         const produitRepository = myDataSource.getRepository(Produit);
//         const promotionRepository = myDataSource.getRepository(Promotion);

//         const produit = await produitRepository.findOne({ where: { id: produitId }, relations: ["promos"] });

//         if (!produit) {
//             return res.status(404).json({ message: 'Produit non trouvé' });
//         }

//         if (produit.is_sale) {
//             produit.is_sale = false;
//             produit.sale_price = 0;
//             await produitRepository.save(produit);

//             const promotions = produit.promos;
//             if (promotions && promotions.length > 0) {
//                 const currentPromotion = promotions[promotions.length - 1];
//                 currentPromotion.dateFin = new Date();
//                 await promotionRepository.save(currentPromotion);

//                 const message = 'Promotion terminée avec succès.';
//                 return success(res, 200, { produit, promotion: currentPromotion }, message);
//             } else {
//                 return res.status(400).json({ message: 'Aucune promotion en cours trouvée' });
//             }
//         } else {
//             return res.status(400).json({ message: 'Le produit n\'est pas en promotion' });
//         }
//     } catch (error) {
//         console.error('Erreur lors de la mise à jour du produit:', error);
//         return res.status(500).json({ message: 'Erreur serveur' });
//     }
// };

export const endProduitPromo = async (req: Request, res: Response) => {
    const { produitId } = req.body;

    try {
        const produitRepository = myDataSource.getRepository(Produit);
        const promotionRepository = myDataSource.getRepository(Promotion);

        const produit = await produitRepository.findOne({ where: { id: produitId } });

        if (!produit) {
            return res.status(404).json({ message: 'Produit non trouvé' });
        }

        if (produit.is_sale) {
            produit.is_sale = false;
            produit.sale_price = 0;
            await produitRepository.save(produit);

            const currentPromotion = await promotionRepository.findOne({
                where: { produit: produitId, dateFin: null },
            });

            if (currentPromotion) {
                currentPromotion.dateFin = new Date();
                await promotionRepository.save(currentPromotion);

                const message = 'Promotion terminée avec succès.';
                return success(res, 200, { produit, promotion: currentPromotion }, message);
            } else {
                return res.status(400).json({ message: 'Aucune promotion en cours trouvée' });
            }
        } else {
            return res.status(400).json({ message: 'Le produit n\'est pas en promotion' });
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour du produit:', error);
        return res.status(500).json({ message: 'Erreur serveur' });
    }
};


export const switchFeature = async (req: Request, res: Response) => {
    try {
        const produitId = parseInt(req.params.id);
        const produitToUpdate = await myDataSource.getRepository(Produit).findOneBy({ id: produitId });

        if (!produitToUpdate) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce produit nexiste pas');
        }

        produitToUpdate.is_featured = !produitToUpdate.is_featured;
        await myDataSource.getRepository(Produit).save(produitToUpdate);

        const statusMessage = produitToUpdate.statut ? 'activé' : 'désactivé';
        const successMessage = `Le produit a bien été ${statusMessage}.`;
        return success(res, 200, produitToUpdate, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le produit n'a pas pu être mis à jour. Réessayez dans quelques instants.`);
    }
}

export const switchHot = async (req: Request, res: Response) => {
    try {
        const produitId = parseInt(req.params.id);
        const produitToUpdate = await myDataSource.getRepository(Produit).findOneBy({ id: produitId });

        if (!produitToUpdate) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce produit nexiste pas');
        }

        produitToUpdate.is_hot = !produitToUpdate.is_hot;
        await myDataSource.getRepository(Produit).save(produitToUpdate);

        const statusMessage = produitToUpdate.statut ? 'activé' : 'désactivé';
        const successMessage = `Le produit a bien été ${statusMessage}.`;
        return success(res, 200, produitToUpdate, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le produit n'a pas pu être mis à jour. Réessayez dans quelques instants.`);
    }
}

export const switchProduit = async (req: Request, res: Response) => {
    try {
        const produitId = parseInt(req.params.id);
        const produitToUpdate = await myDataSource.getRepository(Produit).findOneBy({ id: produitId });

        if (!produitToUpdate) {
            return generateServerErrorCode(res, 400, "L'id n'existe pas", 'Ce produit nexiste pas');
        }

        produitToUpdate.statut = !produitToUpdate.statut;
        await myDataSource.getRepository(Produit).save(produitToUpdate);

        const statusMessage = produitToUpdate.statut ? 'activé' : 'désactivé';
        const successMessage = `Le produit a bien été ${statusMessage}.`;
        return success(res, 200, produitToUpdate, successMessage);
    } catch (error) {
        return generateServerErrorCode(res, 500, error, `Le produit n'a pas pu être mis à jour. Réessayez dans quelques instants.`);
    }
}