"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.preserveBooleanProperties = exports.BOOLEAN_PROPERTIES = void 0;
exports.BOOLEAN_PROPERTIES = [
    'is_sale',
    'is_active',
    'is_featured',
    'is_hot',
    'is_out_of_stock',
    'estPromo',
    'statut',
];
const preserveBooleanProperties = (produit, reqBody) => {
    exports.BOOLEAN_PROPERTIES.forEach(property => {
        if (reqBody[property] === undefined || reqBody[property] === null) {
            reqBody[property] = produit[property];
        }
    });
};
exports.preserveBooleanProperties = preserveBooleanProperties;
