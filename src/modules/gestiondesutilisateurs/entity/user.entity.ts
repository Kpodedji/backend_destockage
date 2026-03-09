import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  BeforeInsert,
} from "typeorm";

import { Role } from "./role.entity";
import bcryptjs from "bcryptjs";
import { IsEmail, IsNotEmpty, Length } from "class-validator";

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  nomComplet: string;

  @Column({ nullable: true })
  prenoms: string;

  @Column({ nullable: true, unique: true })
  @Length(8, undefined, {
    message: "Le numéro de téléphone doit contenir au minimum 8 caractères.",
  })
  telephone: string;

  @Column({ nullable: true })
  sexe: string;

  @Column({ nullable: false, unique: true })
  @IsEmail({}, { message: "L'adresse email est invalide." })
  email: string;

  @Column({ default: false })
  mailIsVerifiy: boolean;

  @Column({ nullable: true })
  tokenVerifyMail: string;

  @Column({ nullable: true })
  createdTokenVerifyMail: Date;

  @Column()
  @IsNotEmpty({ message: "Le mot de passe est une propriété requise." })
  @Length(8, 25, {
    message: "Le mot de passe doit contenir entre 8 et 25 caractères.",
  })
  password: string;

  // ✅ ManyToMany — un user peut avoir plusieurs rôles
  @ManyToMany(() => Role, (role) => role.users, { eager: true })
  @JoinTable({ name: "user_roles" })
  roles: Role[];

  @BeforeInsert()
  async hashPassword() {
    this.password = await bcryptjs.hash(this.password, 12);
  }

  @Column({ default: true })
  statut: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}