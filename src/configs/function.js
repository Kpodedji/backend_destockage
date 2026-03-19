"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.supprimeFichier = exports.deleteFile = exports.decryptage = exports.cryptage = void 0;
const CryptoJS = require("crypto-js");
const fs_1 = require("fs");
const path_1 = require("path");
const fs_2 = __importDefault(require("fs"));
const cleSecrete = process.env.MOT_CLE; // "?C-8H[r8X6R5F{5(M4a2}P/]h_2p%iTRu7vkq5x4EX9YjzC2Tc6=z;cw~8.64KkZ*@aM6$";
console.log("LE MOT CLES SECRET EST ==> ", cleSecrete);
function cryptage(lemot = "") {
    let motCrypter = "";
    do {
        // Chiffrer la chaîne de caractères
        motCrypter = CryptoJS.AES.encrypt(lemot, cleSecrete).toString();
    } while (motCrypter.includes('/')); // Vérifier s'il contient "/"
    return motCrypter;
}
exports.cryptage = cryptage;
function decryptage(lemot = "") {
    const bytes = CryptoJS.AES.decrypt(lemot, cleSecrete);
    return bytes.toString(CryptoJS.enc.Utf8);
}
exports.decryptage = decryptage;
/**
 * Supprime un fichier du dossier uploads/Produits
 * @param folderPath Le chemin du dossier, par exemple "uploads/Produits"
 * @param fileName Le nom du fichier à supprimer, par exemple "fichier.jpg"
 * @returns Une promesse qui est résolue si le fichier est supprimé avec succès, ou rejetée en cas d'erreur
 */
const deleteFile = (folderPath, fileName) => {
    return new Promise((resolve, reject) => {
        const filePath = (0, path_1.join)(folderPath, fileName);
        (0, fs_1.unlink)(filePath, (err) => {
            if (err) {
                return reject(`Erreur lors de la suppression du fichier : ${err.message}`);
            }
            resolve();
        });
    });
};
exports.deleteFile = deleteFile;
function supprimeFichier(chemin, fichier) {
    console.log("Début de la suppression du fichier dans son répertoire");
    return new Promise((resolve, reject) => {
        const filePath = path.join(chemin, fichier);
        console.log("Emplacement ===> ", filePath);
        // Vérifier si le fichier existe
        fs_2.default.access(filePath, fs_2.default.constants.F_OK, (err) => {
            if (err) {
                return reject(new Error('Fichier non trouvé'));
            }
            // Supprimer le fichier
            fs_2.default.unlink(filePath, (err) => {
                if (err) {
                    return reject(new Error('Erreur lors de la suppression du fichier'));
                }
                resolve('Fichier supprimé avec succès');
            });
        });
    });
}
exports.supprimeFichier = supprimeFichier;
