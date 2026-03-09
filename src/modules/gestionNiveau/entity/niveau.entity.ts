import {
  Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn,
  CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable
} from "typeorm";
import { IsNotEmpty } from "class-validator";
import { Salle } from "../../gestiodesSalles/entity/salle";
import { Equipement } from "../../gestiondesEquipements/entity/equipement";

@Entity()
export class Niveau {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, unique: true })
  nom: string;

  @Column({ nullable: true })
  ordre: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}