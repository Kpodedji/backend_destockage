import { Router, Request, Response } from "express";
import nodemailer from "nodemailer";
require("dotenv").config();

interface Contact {
  nomPrenom: string;
  email: string;
  telephone: string;
  objet: string;
  message: string;
}

const router = Router();

router.post("/", async (req: Request<{}, {}, Contact>, res: Response) => {
  const { nomPrenom, email, telephone, objet, message } = req.body;

  try {
    // Création du transporteur SMTP pour Gmail
    const transporter = nodemailer.createTransport({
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
  } catch (err) {
    console.error("Erreur lors de l’envoi du mail :", err);
    res.status(500).json({ message: "Erreur lors de l’envoi du mail" });
  }
});

export default router;
