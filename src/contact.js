"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const nodemailer_1 = __importDefault(require("nodemailer"));
require("dotenv").config();
const router = (0, express_1.Router)();
router.post("/", async (req, res) => {
    const { nomPrenom, email, telephone, objet, message } = req.body;
    try {
        // Création du transporteur SMTP pour Gmail
        const transporter = nodemailer_1.default.createTransport({
            host: process.env.SMTP_HOST, // smtp.gmail.com
            port: 587,
            secure: false, // false pour TLS
            auth: {
                user: process.env.SMTP_USER, // ton email Gmail
                pass: process.env.SMTP_PASS, // mot de passe d'application Gmail
            },
        });
        // Envoi du mail à ta boîte Gmail
        await transporter.sendMail({
            from: `"Mon Site" <${process.env.SMTP_USER}>`, // toujours ton email comme expéditeur
            to: process.env.SMTP_USER, // ta boîte Gmail pour recevoir le formulaire
            subject: `Formulaire Contact: ${objet}`,
            html: `
        <p><strong>Nom :</strong> ${nomPrenom}</p>
        <p><strong>Email :</strong> ${email}</p>
        <p><strong>Téléphone :</strong> ${telephone}</p>
        <p><strong>Message :</strong><br>${message}</p>
      `,
        });
        res.status(200).json({ message: "Email envoyé avec succès" });
    }
    catch (err) {
        console.error("Erreur lors de l’envoi du mail :", err);
        res.status(500).json({ message: "Erreur lors de l’envoi du mail" });
    }
});
exports.default = router;
