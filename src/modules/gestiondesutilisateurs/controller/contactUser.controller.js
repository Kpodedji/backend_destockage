"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteContactUser = exports.updateContactUser = exports.getAllContactsUser = exports.createContactUser = void 0;
const data_source_1 = require("../../../configs/data-source");
const response_1 = require("../../../configs/response");
const class_validator_1 = require("class-validator");
const checkRelationsOneToManyBeforDelete_1 = require("../../../configs/checkRelationsOneToManyBeforDelete");
const ContactUser_1 = require("../entity/ContactUser");
const createContactUser = async (req, res) => {
    try {
        const contact1 = data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser).create(req.body);
        console.log('444444444444 ===> ', contact1);
        const errors = await (0, class_validator_1.validate)(contact1);
        console.log('errorserrorserrors ===> ', errors);
        if (errors.length > 0) {
            const message = (0, response_1.validateMessage)(errors);
            return (0, response_1.generateServerErrorCode)(res, 400, errors, message);
            //throw { status: 400, errors, message }; // Lancer une erreur personnalisée
        }
        const contact = await data_source_1.myDataSource.manager.transaction(async (transactionalEntityManager) => {
            const savedContact = await transactionalEntityManager.save(contact1);
            console.log('savedContactsavedContact ===> ', savedContact);
            return savedContact;
        });
        const message = `Le contact a bien été créé.`;
        return (0, response_1.success)(res, 201, contact, message);
    }
    catch (error) {
        if (error.status) {
            return (0, response_1.generateServerErrorCode)(res, error.status, error.errors, error.message);
        }
        if (error instanceof class_validator_1.ValidationError || error?.code === "ER_DUP_ENTRY") {
            const message = 'Ce contact existe déjà.';
            return (0, response_1.generateServerErrorCode)(res, 400, error, message);
        }
        const message = `Erreur lors de la création du contact. Réessayez dans quelques instants.`;
        return (0, response_1.generateServerErrorCode)(res, 500, error, message);
    }
};
exports.createContactUser = createContactUser;
const getAllContactsUser = async (req, res) => {
    const contactRepository = data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser);
    // const client = req.query.client
    const client = req.body.client;
    console.log('ddddddd', client, req.body.userCreation);
    try {
        let contactQuery = data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser)
            .createQueryBuilder('cn')
            .innerJoinAndSelect("cn.client", "client");
        if (client) {
            contactQuery = contactQuery.where("client.id = :client", { client });
        }
        const message = "Récupération faite pour les contacts du client";
        const contacts = await contactQuery.getMany();
        return (0, response_1.success)(res, 200, contacts, message);
        //return res.status(200).json({ contacts });
    }
    catch (error) {
        return res.status(500).json({ message: "vous n'avez pas ce privilège.", error: error.message });
    }
};
exports.getAllContactsUser = getAllContactsUser;
const updateContactUser = async (req, res) => {
    const contact = await data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser).findOneBy({ id: parseInt(req.params.id), });
    if (!contact) {
        return (0, response_1.generateServerErrorCode)(res, 400, "L'id n'existe pas", 'Ce rôle existe déjà');
    }
    const contactmerge = data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser).merge(contact, req.body);
    const errors = await (0, class_validator_1.validate)(contactmerge);
    if (errors.length > 0) {
        const message = (0, response_1.validateMessage)(errors);
        return (0, response_1.generateServerErrorCode)(res, 400, errors, message);
    }
    await data_source_1.myDataSource.manager.transaction(async (transactionalEntityManager) => {
        const resulRo = await transactionalEntityManager.save(contactmerge);
    }).then(contact => {
        const message = `Le contact a bien été modifié.`;
        return (0, response_1.success)(res, 200, contact, message);
    }).catch(error => {
        if (error instanceof class_validator_1.ValidationError) {
            return (0, response_1.generateServerErrorCode)(res, 400, error, 'Ce contact existe déjà');
        }
        if (error.code == "ER_DUP_ENTRY") {
            return (0, response_1.generateServerErrorCode)(res, 400, error, 'Ce contact existe déjà');
        }
        const message = `Le contact n'a pas pu être ajouté. Réessayez dans quelques instants.`;
        return (0, response_1.generateServerErrorCode)(res, 500, error, message);
    });
};
exports.updateContactUser = updateContactUser;
const deleteContactUser = async (req, res) => {
    const resultat = await (0, checkRelationsOneToManyBeforDelete_1.checkRelationsOneToMany)('ContactUser', parseInt(req.params.id));
    await data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser).findOneBy({ id: parseInt(req.params.id) }).then(contact => {
        if (contact === null) {
            const message = `Le rôle demandé n'existe pas. Réessayez avec un autre identifiant.`;
            return (0, response_1.generateServerErrorCode)(res, 400, "L'id n'existe pas", message);
        }
        if (resultat) {
            const message = `Ce contact est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.`;
            return (0, response_1.generateServerErrorCode)(res, 400, "Ce contact est lié à d'autres enregistrements. Vous ne pouvez pas le supprimer.", message);
        }
        else {
            data_source_1.myDataSource.getRepository(ContactUser_1.ContactUser).softRemove(contact)
                .then(_ => {
                const message = `Le contact avec l'identifiant n°${contact.id} a bien été supprimé.`;
                return (0, response_1.success)(res, 200, contact, message);
            });
        }
    })
        .catch(error => {
        const message = `Le contact n'a pas pu être supprimé. Réessayez dans quelques instants.`;
        return (0, response_1.generateServerErrorCode)(res, 500, error, message);
    });
};
exports.deleteContactUser = deleteContactUser;
