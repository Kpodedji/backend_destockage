import multer from "multer";

// Configuration de Multer
const upload = multer({
  storage: multer.memoryStorage(), // ou diskStorage si tu veux enregistrer sur disque
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 Mo max
  },
});

export default upload;
