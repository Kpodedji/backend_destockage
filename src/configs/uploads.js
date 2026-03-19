"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.partenaireListen = exports.membreListen = exports.articleListen = exports.prduitListen = exports.listen = exports.upload = exports.fileFilter = exports.ALLOWED_EXTENSIONS = exports.ALLOWED_MIME_TYPES = exports.membreUpload = exports.partenaireUpload = void 0;
const multer = require("multer");
var moment = require('moment-timezone');
const timezone_name = "Asia/Kolkata";
function serverDateTime(format) {
    var jun = moment(new Date());
    jun.tz(timezone_name).format();
    return jun.format(format);
}
const fileNameGenerate = (extension) => {
    var chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var result = '';
    for (let i = 10; i > 0; i--)
        result += chars[Math.floor(Math.random() * chars.length)];
    return serverDateTime('YYYYMMDDHHmmssms') + result + '.' + extension;
};
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const nmbre = file.originalname.split(".");
        file.originalname = fileNameGenerate(nmbre[nmbre.length - 1]);
        cb(null, file.originalname);
        // files.push(file);
    }
});
const produitstorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/Produits/');
    },
    filename: function (req, file, cb) {
        const nmbre = file.originalname.split(".");
        file.originalname = fileNameGenerate(nmbre[nmbre.length - 1]);
        cb(null, file.originalname);
        // files.push(file);
    }
});
const membrestorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/membres/");
    },
    filename: function (req, file, cb) {
        const nmbre = file.originalname.split(".");
        file.originalname = fileNameGenerate(nmbre[nmbre.length - 1]);
        cb(null, file.originalname);
        // files.push(file);
    }
});
const partenairestorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/partenaires");
    },
    filename: function (req, file, cb) {
        const nmbre = file.originalname.split(".");
        file.originalname = fileNameGenerate(nmbre[nmbre.length - 1]);
        cb(null, file.originalname);
        // files.push(file);
    }
});
exports.partenaireUpload = multer({
    storage: partenairestorage,
    // facultatif — tu peux l’enlever si tu veux tout accepter
    limits: { fileSize: 10 * 1024 * 1024 }, // limite à 10 Mo
});
// const fileFilter = (req: any, file: any, cb: any) => {
//   const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
//   const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
//   const mimetype = allowedTypes.test(file.mimetype);
//   if (mimetype && extname) {
//     cb(null, true);
//   } else {
//     cb(new Error("Type de fichier non autorisé (image, PDF, Word uniquement)."));
//   }
// };
exports.membreUpload = multer({
    storage: membrestorage,
    // facultatif — tu peux l’enlever si tu veux tout accepter
    limits: { fileSize: 10 * 1024 * 1024 }, // limite à 10 Mo
});
const articlestorage = multer.diskStorage({
    destination: function (req, file, cb) {
        console.log("REQUEST ==> ", req.files);
        cb(null, 'uploads/Articles/');
    },
    filename: function (req, file, cb) {
        const nmbre = file.originalname.split(".");
        file.originalname = fileNameGenerate(nmbre[nmbre.length - 1]);
        cb(null, file.originalname);
        // files.push(file);
    }
});
// const fileFilter = (req, file, cb) => {
//   // reject a file
//   if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'video/*' || file.mimetype === 'video/mp4' || file.mimetype === 'image/png' || file.mimetype === 'application/pdf' || file.mimetype === 'application/msword') {
//     cb(null, true);
//   } else {
//     console.log("Le fichier n'est pas autorisé");
//     // cb(new Error('Le fichier n\'est pas autorisé'), false);
//     cb(null, false);
//   }
// };
const fileFilters = (req, file, cb) => {
    // reject a file
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'video/*' || file.mimetype === 'video/mp4' || file.mimetype === 'image/png' || file.mimetype === 'application/pdf' || file.mimetype === 'application/msword') {
        cb(null, true);
    }
    else {
        cb(null, false);
    }
};
exports.ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'video/mp4',
    'application/pdf',
    'application/msword',
];
// Extensions autorisées correspondant aux types MIME
exports.ALLOWED_EXTENSIONS = [
    'jpeg',
    'jpg',
    'png',
    'mp4',
    'pdf',
    'doc',
    'docx'
];
const fileFilter = (req, file, cb) => {
    console.log("🔍 FILEFILTER - File to be uploaded:", {
        fieldname: file.fieldname,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size
    });
    const fileExtension = file.originalname.split('.').pop()?.toLowerCase() || '';
    console.log("🔍 FILEFILTER - Extension extraite:", fileExtension);
    console.log("🔍 FILEFILTER - MIME type:", file.mimetype);
    console.log("🔍 FILEFILTER - Extension autorisée?", exports.ALLOWED_EXTENSIONS.includes(fileExtension));
    console.log("🔍 FILEFILTER - MIME autorisé?", exports.ALLOWED_MIME_TYPES.includes(file.mimetype));
    // Vérifier le type MIME et l'extension
    if (exports.ALLOWED_MIME_TYPES.includes(file.mimetype) && exports.ALLOWED_EXTENSIONS.includes(fileExtension)) {
        console.log("✅ FILEFILTER - Fichier accepté");
        cb(null, true);
    }
    else {
        console.log("❌ FILEFILTER - Fichier rejeté");
        const error = new Error("Type de fichier non supporté !");
        error.code = "UNSUPPORTED_FILE_TYPE";
        cb(error, false);
    }
};
exports.fileFilter = fileFilter;
exports.upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 50 //50Mo
    },
    fileFilter: exports.fileFilter
});
exports.listen = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 50 //50Mo
    },
    fileFilter: exports.fileFilter
});
exports.prduitListen = multer({
    storage: produitstorage,
    limits: {
        fileSize: 1024 * 1024 * 20 //20Mo
    },
    fileFilter: exports.fileFilter
});
exports.articleListen = multer({
    storage: articlestorage,
    limits: {
        fileSize: 1024 * 1024 * 20 //20Mo
    },
    fileFilter: exports.fileFilter
});
exports.membreListen = multer({
    storage: membrestorage,
    limits: {
        fileSize: 1024 * 1024 * 50 //10Mo
    },
    fileFilter: exports.fileFilter
});
exports.partenaireListen = multer({
    storage: partenairestorage,
    limits: {
        fileSize: 1024 * 1024 * 50 //50Mo
    },
    fileFilter: exports.fileFilter
});
