import {
  Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable
} from "typeorm";
import { IsNotEmpty } from "class-validator";
import { Salle } from "../../gestiodesSalles/entity/salle";
import { Equipement } from "../../gestiondesEquipements/entity/equipement";

@Entity()
export class Reservation {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "datetime", nullable: false })
  @IsNotEmpty({ message: "La date de début est obligatoire" })
  dateDebut: Date;

  @Column({ type: "datetime", nullable: false })
  @IsNotEmpty({ message: "La date de fin est obligatoire" })
  dateFin: Date;

  @Column()
  @IsNotEmpty({ message: "La salle est obligatoire" })
  salleId: number;

  @Column({ nullable: true })
  userId: number;

  @Column({ type: "text", nullable: true })
  motif: string;

  @Column({ nullable: true })
  document: string;
  // ✅ AJOUTER ICI
@Column({ default: 'en_attente' })
validation: string;

  @ManyToOne(() => Salle, salle => salle.reservations, { eager: true })
  @JoinColumn({ name: "salleId" })
  salle: Salle;

  @ManyToMany(() => Equipement, { eager: true })
  @JoinTable()
  equipements: Equipement[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}