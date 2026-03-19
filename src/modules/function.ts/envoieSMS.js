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
exports.verification = exports.sendverificationcode = exports.sendSMS = exports.replaceAndSend = exports.replaceVariable = void 0;
const dotenv = __importStar(require("dotenv"));
const twilio_1 = __importDefault(require("twilio"));
const data_source_1 = require("../../configs/data-source");
dotenv.config();
// import { myDataSource } from "../../../configs/data-source";
/**
 *
 * @param contenu du modele de notification
 * @param element l'entity qui contient les données
 * @returns la notification avec les variables remplacées
 */
const replaceVariable = async (contenu, element) => {
    let contenuTempon;
    let variables = contenu.match(/\[\[(.*?)\]\]/g);
    if (variables) {
        for (let i = 0; i < variables.length; i++) {
            const variable = variables[i];
            let variableNames = variable.replace(/\[\[(.*?)\]\]/g, '$1');
            variableNames = variableNames.split(':');
            if (variableNames.length > 1) {
                if (variableNames.length === 2) {
                    if (typeof element[variableNames[0]] != 'object') {
                        const relationName0 = variableNames[0];
                        const relationName1 = variableNames[1];
                        const a = await data_source_1.myDataSource.getRepository(variableNames[0]).findOne({ where: { id: (element[variableNames[0]]) } });
                        contenuTempon = a[relationName0][relationName1];
                    }
                    else {
                        contenuTempon = (element[variableNames[0]])[variableNames[1]];
                    }
                }
                if (variableNames.length === 3) {
                    if (typeof element[variableNames[0]] != 'object') {
                        const relationName1 = variableNames[1];
                        const relationName2 = variableNames[2];
                        const a = await data_source_1.myDataSource.getRepository(variableNames[0]).findOne({ where: { id: element[variableNames[0]] }, relations: { [relationName1]: true } });
                        contenuTempon = a[relationName1][relationName2];
                    }
                    else if (typeof element[variableNames[1]] != 'object') {
                        const relationName2 = variableNames[2];
                        const a = await data_source_1.myDataSource.getRepository(variableNames[1]).findOne({ where: { id: (element[variableNames[0]])[variableNames[1]] } });
                        contenuTempon = a[relationName2];
                    }
                    else {
                        contenuTempon = ((element[variableNames[0]])[variableNames[1]])[variableNames[2]];
                    }
                }
                //
            }
            else {
                contenuTempon = element[variableNames[0]];
            }
            contenu = contenu.replace(variable, contenuTempon);
        }
    }
    return contenu;
};
exports.replaceVariable = replaceVariable;
const replaceAndSend = async (IdTypeNotification, element, numero, options = null) => {
    const send = (0, exports.sendSMS)(numero, "Message", options);
    return send;
};
exports.replaceAndSend = replaceAndSend;
const sendSMS = async (numero, message, options = null) => {
    console.log("");
    console.log("###########################################################");
    console.log("####                                                  #####");
    console.log("####                      ENVOIE D'SMS                #####");
    console.log("numero: ", numero.replace(/\s+/g, ''));
    console.log("message: ", message);
    console.log("####                                                  #####");
    console.log("###########################################################");
    console.log("");
    const url = encodeURI(`${process.env.TEXTO_BASE_URL}/messages/send?from=${process.env.TEXTO_SENDER}&to=${numero.replace(/\s+/g, '')}& content=${message}& token=${process.env.TEXTO_TOKEN} `);
    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {},
        });
        const data = await response.json();
        console.log(JSON.stringify(data));
        return true;
    }
    catch (error) {
        console.log(JSON.stringify(error));
        return false;
    }
};
exports.sendSMS = sendSMS;
function sendverificationcode(numero) {
    const client = (0, twilio_1.default)(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
    return client.verify.v2.services(process.env.SERVICE_ID)
        .verifications
        .create({ locale: 'fr', to: numero, channel: 'sms' })
        .then(data => {
        var message = "Le code vérification est envoyé !";
        return { message, data };
    }).catch(e => {
        return { message: "Le code n'a pas été envoyé", numero, data: e.data };
    });
}
exports.sendverificationcode = sendverificationcode;
function verification(numero, code) {
    const client = (0, twilio_1.default)(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
    return client.verify.v2.services(process.env.SERVICE_ID).verificationChecks.create({ to: numero, code: code }).then(data => {
        return data;
    }).catch(e => {
        return e.data;
    });
}
exports.verification = verification;
