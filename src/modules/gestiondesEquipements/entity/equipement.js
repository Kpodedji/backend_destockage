"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Equipement = exports.TypeEquipement = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const salle_1 = require("../../gestiodesSalles/entity/salle");
// ✅ TypeEquipement intégré dans le même fichier
const typeorm_2 = require("typeorm");
const class_validator_2 = require("class-validator");
let TypeEquipement = class TypeEquipement {
};
exports.TypeEquipement = TypeEquipement;
__decorate([
    (0, typeorm_2.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], TypeEquipement.prototype, "id", void 0);
__decorate([
    (0, typeorm_2.Column)({ nullable: false, unique: true }),
    (0, class_validator_2.IsNotEmpty)({ message: "Le nom du type est obligatoire" }),
    __metadata("design:type", String)
], TypeEquipement.prototype, "nom", void 0);
__decorate([
    (0, typeorm_2.OneToMany)(() => Equipement, eq => eq.typeEquipement),
    __metadata("design:type", Array)
], TypeEquipement.prototype, "equipements", void 0);
__decorate([
    (0, typeorm_2.CreateDateColumn)(),
    __metadata("design:type", Date)
], TypeEquipement.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_2.UpdateDateColumn)(),
    __metadata("design:type", Date)
], TypeEquipement.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_2.DeleteDateColumn)(),
    __metadata("design:type", Date)
], TypeEquipement.prototype, "deletedAt", void 0);
exports.TypeEquipement = TypeEquipement = __decorate([
    (0, typeorm_2.Entity)()
], TypeEquipement);
let Equipement = class Equipement {
};
exports.Equipement = Equipement;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Equipement.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => TypeEquipement, type => type.equipements),
    (0, typeorm_1.JoinColumn)({ name: "typeEquipementId" }),
    __metadata("design:type", TypeEquipement)
], Equipement.prototype, "typeEquipement", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    (0, class_validator_1.IsNotEmpty)({ message: "Le type d'équipement est obligatoire" }),
    __metadata("design:type", Number)
], Equipement.prototype, "typeEquipementId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => salle_1.Salle, salle => salle.equipements),
    (0, typeorm_1.JoinColumn)({ name: "salleId" }),
    __metadata("design:type", salle_1.Salle)
], Equipement.prototype, "salle", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    (0, class_validator_1.IsNotEmpty)({ message: "La salle est obligatoire" }),
    __metadata("design:type", Number)
], Equipement.prototype, "salleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 1 }),
    (0, class_validator_1.Min)(1, { message: "La quantité doit être au moins 1" }),
    __metadata("design:type", Number)
], Equipement.prototype, "quantite", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: "fonctionnel" }),
    __metadata("design:type", String)
], Equipement.prototype, "etat", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Equipement.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Equipement.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Equipement.prototype, "deletedAt", void 0);
exports.Equipement = Equipement = __decorate([
    (0, typeorm_1.Entity)()
], Equipement);
