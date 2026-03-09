import {
  Entity, PrimaryGeneratedColumn, Column,
  DeleteDateColumn, CreateDateColumn, UpdateDateColumn, OneToMany
} from "typeorm";
import { IsNotEmpty } from "class-validator";
import { Reservation } from "../../gestiondesReservations/entity/reservation";
import { Equipement } from "../../gestiondesEquipements/entity/equipement";

@Entity()
export class Salle {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  @IsNotEmpty({ message: "Le nom de la salle n'est pas renseigné" })
  nomsalle: string;

  @Column({ nullable: false })
  @IsNotEmpty({ message: "Le niveau n'est pas renseigné" })
  niveau: string;

  @Column({ type: "int", nullable: false })
  @IsNotEmpty({ message: "Le nombre de places n'est pas renseigné" })
  nombreplace: number;

  // ✅ Relation avec Equipement (table dédiée)
  @OneToMany(() => Equipement, equipement => equipement.salle, { eager: true })
  equipements: Equipement[];

  // Relation avec Reservation
  @OneToMany(() => Reservation, reservation => reservation.salle)
  reservations: Reservation[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}