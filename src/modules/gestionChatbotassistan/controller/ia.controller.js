"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rapport = exports.chat = void 0;
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const chat = async (req, res) => {
    try {
        const { message, contexte } = req.body;
        if (!message) {
            return res.status(400).json({ message: "Message requis" });
        }
        const client = new groq_sdk_1.default({
            apiKey: process.env.GROQ_API_KEY,
        });
        console.log("Clé Groq présente :", !!process.env.GROQ_API_KEY);
        const response = await client.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            max_tokens: 1024,
            messages: [
                {
                    role: "system",
                    content: `Tu es un assistant intelligent intégré dans une application de gestion de salles appelée RoomManager.
          Tu aides les utilisateurs à :
          - Trouver des salles disponibles
          - Faire des réservations
          - Répondre aux questions sur les salles et équipements
          - Donner des conseils sur l'utilisation de l'application
          
          Voici les données actuelles de l'application :
          ${contexte ? JSON.stringify(contexte) : "Aucune donnée disponible"}
          
          Réponds toujours en français, de manière claire et concise.`
                },
                { role: "user", content: message }
            ],
        });
        const texte = response.choices[0].message.content || "";
        return res.status(200).json({ reponse: texte });
    }
    catch (error) {
        console.error("Erreur IA détaillée:", error.message);
        return res.status(500).json({
            message: "Erreur lors de la communication avec l'IA",
            detail: error.message
        });
    }
};
exports.chat = chat;
const rapport = async (req, res) => {
    try {
        const client = new groq_sdk_1.default({ apiKey: process.env.GROQ_API_KEY });
        // Charger les données depuis la BDD
        const { salles, reservations, periode } = req.body;
        const response = await client.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            max_tokens: 2048,
            messages: [
                {
                    role: "system",
                    content: `Tu es un expert en analyse de données pour une application de gestion de salles.
          Analyse les données fournies et génère un rapport structuré en JSON avec exactement ce format :
          {
            "resume": "résumé en 2-3 phrases",
            "totalReservations": nombre,
            "tauxOccupation": pourcentage,
            "sallesPlusUtilisees": [{"nom": "...", "reservations": nombre}],
            "heuresPointe": [{"heure": "...", "count": nombre}],
            "tendance": "hausse|baisse|stable",
            "recommandations": ["recommandation 1", "recommandation 2", "recommandation 3"],
            "alertes": ["alerte 1"]
          }
          Réponds UNIQUEMENT avec le JSON, sans texte autour.`
                },
                {
                    role: "user",
                    content: `Analyse ces données pour la période ${periode || 'du dernier mois'} :
          Salles : ${JSON.stringify(salles)}
          Réservations : ${JSON.stringify(reservations)}`
                }
            ],
        });
        const texte = response.choices[0].message.content || "{}";
        const clean = texte.replace(/```json|```/g, "").trim();
        const data = JSON.parse(clean);
        return res.status(200).json({ rapport: data });
    }
    catch (error) {
        console.error("Erreur rapport IA:", error.message);
        return res.status(500).json({ message: "Erreur génération rapport", detail: error.message });
    }
};
exports.rapport = rapport;
