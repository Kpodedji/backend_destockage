import * as fs from 'fs';
import * as path from 'path';

/**
 * Génère un nom de fichier unique
 */
const generateUniqueFilename = (extension: string): string => {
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
export const saveBase64File = async (base64Data: string, originalName?: string): Promise<string> => {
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
    
  } catch (error) {
    console.error('❌ Erreur lors de la sauvegarde du fichier base64:', error);
    throw new Error('Erreur lors de la sauvegarde du fichier');
  }
};

/**
 * Vérifie si une chaîne est du base64 valide
 */
export const isBase64 = (str: string): boolean => {
  try {
    return btoa(atob(str)) === str;
  } catch (err) {
    return false;
  }
};

/**
 * Vérifie si une chaîne ressemble à des données base64 d'image
 */
export const isBase64Image = (str: string): boolean => {
  return str.startsWith('data:image/') && str.includes('base64,');
};
