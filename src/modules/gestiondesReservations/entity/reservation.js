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
exports.Reservation = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const salle_1 = require("../../gestiodesSalles/entity/salle");
const equipement_1 = require("../../gestiondesEquipements/entity/equipement");
let Reservation = class Reservation {
};
exports.Reservation = Reservation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Reservation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "datetime", nullable: false }),
    (0, class_validator_1.IsNotEmpty)({ message: "La date de début est obligatoire" }),
    __metadata("design:type", Date)
], Reservation.prototype, "dateDebut", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "datetime", nullable: false }),
    (0, class_validator_1.IsNotEmpty)({ message: "La date de fin est obligatoire" }),
    __metadata("design:type", Date)
], Reservation.prototype, "dateFin", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    (0, class_validator_1.IsNotEmpty)({ message: "La salle est obligatoire" }),
    __metadata("design:type", Number)
], Reservation.prototype, "salleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], Reservation.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", String)
], Reservation.prototype, "motif", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Reservation.prototype, "document", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'en_attente' }),
    __metadata("design:type", String)
], Reservation.prototype, "validation", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => salle_1.Salle, salle => salle.reservations, { eager: true }),
    (0, typeorm_1.JoinColumn)({ name: "salleId" }),
    __metadata("design:type", salle_1.Salle)
], Reservation.prototype, "salle", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => equipement_1.Equipement, { eager: true }),
    (0, typeorm_1.JoinTable)(),
    __metadata("design:type", Array)
], Reservation.prototype, "equipements", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Reservation.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Reservation.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Reservation.prototype, "deletedAt", void 0);
exports.Reservation = Reservation = __decorate([
    (0, typeorm_1.Entity)()
], Reservation);
