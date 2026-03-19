"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailOtp = exports.sendEmail2 = exports.waitForFile = exports.sendEmail = void 0;
const dotenv = __importStar(require("dotenv"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');
dotenv.config();
const sendEmail = async (subject, email, code, attachements = null, options = null) => {
    console.log(subject, "< === >", email, "< === >", code, "< === >", attachements, "< === >", options);
    try {
        let transporter = nodemailer_1.default.createTransport({
            host: 'mail.laposte.bj',
            port: 465,
            secure: true,
            auth: {
                user: 'bp@laposte.bj',
                pass: '@Laposte2024'
            },
        });
        let contenu = `Bienvenu à LA POSTE DU BENIN. Votre mot de passe de connexion est le suivant : ${code} `;
        let mailOptions = {
            from: '" POSTE BENIN | E-BOITE POSTAL TEST " <bp@laposte.bj>',
            to: email,
            subject: subject,
            html: '',
            attachments: attachements
        };
        let data = {
            contenu: contenu,
            imageUrl: `http://${process.env.SERVEUR_URL}/uploads/logo.png`,
        };
        ejs.renderFile(path.join(__dirname, '../template/emailTemplate.ejs'), data, function (err, data) {
            if (err) {
                //
            }
            else {
                mailOptions.html = data;
                transporter.sendMail(mailOptions, function (error, info) {
                    if (error) {
                        console.error('Erreur lors de l’envoi du mail:', error);
                    }
                    else {
                        console.log('Email envoyé: ' + info.response);
                    }
                });
            }
        });
    }
    catch (error) {
        console.error('Erreur survenue lors de l’envoi de courrier:', error);
    }
};
exports.sendEmail = sendEmail;
// Fonction pour attendre que le fichier existe
const waitForFile = (filePath, timeout = 30000, interval = 1000) => {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        const checkFile = () => {
            if (fs.existsSync(filePath)) {
                resolve(true);
            }
            else if (Date.now() - startTime >= timeout) {
                reject(new Error('Le fichier n\'existe toujours pas après le délai imparti.'));
            }
            else {
                setTimeout(checkFile, interval);
            }
        };
        checkFile();
    });
};
exports.waitForFile = waitForFile;
const sendEmail2 = async (IdTypeNotification, subject, email, entity, attachments = null, options = null) => {
    console.log("Début de l'envoi de mail ===>");
    try {
        let transporter = nodemailer_1.default.createTransport({
            host: 'mail.laposte.bj',
            port: 465,
            secure: true,
            auth: {
                user: 'bp@laposte.bj',
                pass: '@Laposte2024'
            },
        });
        let contenu = '';
        let mailOptions = {
            from: '"POSTE BENIN | E-BOITE POSTAL TEST" <bp@laposte.bj>',
            to: email,
            subject: subject,
            html: '',
            attachments: attachments || []
        };
        const filePath = path.join(__dirname, `../../../../uploads/Recu/${entity.refPaiement}.pdf`);
        console.log("Chemin du fichier PDF:", filePath);
        try {
            // Attendre que le fichier soit disponible (timeout de 30 secondes)
            await (0, exports.waitForFile)(filePath, 30000, 500); // 30 secondes max, vérification chaque seconde
            // Une fois que le fichier est disponible, on l'ajoute aux pièces jointes
            mailOptions.attachments.push({
                filename: entity.refPaiement + '.pdf',
                path: filePath,
                contentType: 'application/pdf'
            });
        }
        catch (err) {
            console.error('Erreur : le fichier PDF n\'a pas été trouvé dans le délai imparti.', err);
            return; // Sortir de la fonction si le fichier n'est pas trouvé après le délai imparti
        }
        let data = {
            contenu: (contenu + ' ' + (options == null ? '' : options)),
            imageUrl: `http://${process.env.SERVEUR_URL}/uploads/logo.png`,
        };
        ejs.renderFile(path.join(__dirname, '../template/emailTemplate.ejs'), data, function (err, data) {
            if (err) {
                console.error('Erreur lors du rendu du template EJS:', err);
            }
            else {
                mailOptions.html = data;
                transporter.sendMail(mailOptions, function (error, info) {
                    if (error) {
                        console.error('Erreur lors de l’envoi du mail:', error);
                    }
                    else {
                        console.log('Email envoyé: ' + info.response);
                    }
                });
            }
        });
    }
    catch (error) {
        console.error('Erreur survenue lors de l’envoi de courrier:', error);
    }
};
exports.sendEmail2 = sendEmail2;
const sendEmailOtp = async (email, contenu, options = null) => {
    try {
        let transporter = nodemailer_1.default.createTransport({
            host: 'mail.laposte.bj',
            port: 465,
            secure: true,
            auth: {
                user: 'bp@laposte.bj',
                pass: '@Laposte2024'
            },
        });
        let mailOptions = {
            from: '" POSTE BENIN | E-BOITE POSTAL " <bp@laposte.bj>',
            to: email,
            subject: "Vérification OTP",
            //text:contenu,
            html: "<h3>Bonjour,</h3><p>Heureux de vous revoir</p><p>" + contenu + "</p><p>Ce code expirera dans 5 min </p><p> Si vous n\'êtes pas à l'origine de cette action, veuillez ignorer ce message.</p>"
        };
        transporter.sendMail(mailOptions, function (error, info) {
            console.log('Email envoyé : ' + info.response);
            if (error) {
                console.log(error, "errorerrorerrorerrorerror");
            }
        });
        return true;
    }
    catch (error) {
        console.error('Erreur survenue lors de l’envoi de courrier:', error);
        return false;
    }
};
exports.sendEmailOtp = sendEmailOtp;
