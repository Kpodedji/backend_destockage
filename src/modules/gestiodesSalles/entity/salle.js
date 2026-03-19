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
exports.Salle = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const reservation_1 = require("../../gestiondesReservations/entity/reservation");
const equipement_1 = require("../../gestiondesEquipements/entity/equipement");
let Salle = class Salle {
};
exports.Salle = Salle;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Salle.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    (0, class_validator_1.IsNotEmpty)({ message: "Le nom de la salle n'est pas renseigné" }),
    __metadata("design:type", String)
], Salle.prototype, "nomsalle", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    (0, class_validator_1.IsNotEmpty)({ message: "Le niveau n'est pas renseigné" }),
    __metadata("design:type", String)
], Salle.prototype, "niveau", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", nullable: false }),
    (0, class_validator_1.IsNotEmpty)({ message: "Le nombre de places n'est pas renseigné" }),
    __metadata("design:type", Number)
], Salle.prototype, "nombreplace", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => equipement_1.Equipement, equipement => equipement.salle, { eager: true }),
    __metadata("design:type", Array)
], Salle.prototype, "equipements", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => reservation_1.Reservation, reservation => reservation.salle),
    __metadata("design:type", Array)
], Salle.prototype, "reservations", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Salle.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Salle.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Salle.prototype, "deletedAt", void 0);
exports.Salle = Salle = __decorate([
    (0, typeorm_1.Entity)()
], Salle);
