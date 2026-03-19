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
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBase64Image = exports.isBase64 = exports.saveBase64File = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Génère un nom de fichier unique
 */
const generateUniqueFilename = (extension) => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    return `${timestamp}${random}.${extension}`;
};
/**
 * Sauvegarde un fichier base64 dans le dossier uploads/membres/
 * @param base64Data - Les données base64 du fichier
 * @param originalName - Le nom original du fichier (pour extraire l'extension)
 * @returns Le nom du fichier sauvegardé
 */
const saveBase64File = async (base64Data, originalName) => {
    try {
        // Extraire l'extension du nom original ou par défaut jpg
        let extension = 'jpg';
        if (originalName) {
            const ext = path.extname(originalName).toLowerCase().substring(1);
            if (ext) {
                extension = ext;
            }
        }
        // Nettoyer les données base64 (enlever le préfixe data:image/...;base64,)
        const cleanBase64 = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
        // Générer un nom de fichier unique
        const filename = generateUniqueFilename(extension);
        const filePath = path.join('uploads', 'membres', filename);
        // Créer le dossier si il n'existe pas
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        // Sauvegarder le fichier
        fs.writeFileSync(filePath, cleanBase64, 'base64');
        console.log(`✅ Fichier base64 sauvegardé: ${filename}`);
        return filename;
    }
    catch (error) {
        console.error('❌ Erreur lors de la sauvegarde du fichier base64:', error);
        throw new Error('Erreur lors de la sauvegarde du fichier');
    }
};
exports.saveBase64File = saveBase64File;
/**
 * Vérifie si une chaîne est du base64 valide
 */
const isBase64 = (str) => {
    try {
        return btoa(atob(str)) === str;
    }
    catch (err) {
        return false;
    }
};
exports.isBase64 = isBase64;
/**
 * Vérifie si une chaîne ressemble à des données base64 d'image
 */
const isBase64Image = (str) => {
    return str.startsWith('data:image/') && str.includes('base64,');
};
exports.isBase64Image = isBase64Image;
