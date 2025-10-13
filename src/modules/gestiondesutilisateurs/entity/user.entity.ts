import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Timestamp,
  Unique,
  OneToMany,
  BeforeInsert,
  OneToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { Role } from "./role.entity";
import bcryptjs = require("bcryptjs");

import { IsEmail, IsNotEmpty, IsStrongPassword, Length, Min } from "class-validator";
import { Article } from "../../gestiondesarticles/entity/Article";
// import { Contrat } from "../../gestiondescontrats/entity/Contrat";
// import { Bureau } from "../../gestiondesagences/entity/Bureau";
// import { Abonne } from "../../gestiondesabonnets/entity/Abonne";
// import { Client } from "../../gestiondescommandes/entity/Client";
// import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
// import { Commune } from "../../gestiondeszones/entity/Communes";
// import { Commande } from "../../gestiondescommandes/entity/commande";
import { ContactUser } from "./ContactUser";
@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  nomComplet: string;

  @Column({ nullable: true, unique: true })
  @Length(8, undefined, { message: "Le numéro de téléphone doit contenir au minimum 8 caractères." })
  telephone: string;

  // @ManyToOne(()=>Bureau)
  // agence:Bureau

  @Column({ nullable: true })
  //@IsNotEmpty({ message: 'Le sexe est une propriété requise.' })
  sexe: string;

  @Column({ nullable: false, unique: true })
  @IsEmail({}, { message: "L'adresse email est invalide." })
  email: string;

  @Column({ nullable: true })
  numeroNational: string;

  @Column({ default: false })
  mailIsVerifiy: boolean;

  @Column({ nullable: true })
  tokenVerifyMail: string;

  @Column({ nullable: true })
  createdTokenVerifyMail: Date;

  // @OneToOne(()=>Abonne, (abonne)=>abonne.user)
  // @JoinColumn()
  // abonne:Abonne

  @Column()
  @IsNotEmpty({ message: "Le mot de passe est une propriété requise." })
  // @IsStrongPassword({minLength: 8,minLowercase: 1,minUppercase: 1,minNumbers: 1,minSymbols: 1})
  // @IsStrongPassword({minLength: 8,minLowercase: 1,minUppercase: 1,minNumbers: 1,minSymbols: 1})
  // { message:"Utilisez 8 caractères ou plus avec un mélange d'au moins une lettre majuscule, minuscule, de chiffres et de symboles." })
  @Length(8, 25, { message: "Le mot de passe doit contenir entre 8 et 25 caractères." })
  password: string;

  @ManyToOne(() => Role, (role) => role.users)
  role: Role;

  @BeforeInsert()
  async addRef() {
    this.password = await bcryptjs.hash(this.password, 12);
  }

  @OneToMany(() => Article, (article) => article.user)
  articles: Article[];

  // @OneToMany(() => Contrat, contrat => contrat.user)
  // contrats: Contrat[];

  // @OneToOne(() => Client)
  // @JoinColumn()
  // client: Client;

  @Column({ default: false })
  estMarchand: boolean;

  @Column({ default: false })
  estLivreur: boolean;

  @Column({ nullable: true })
  codeMarchand: string;

  // @ManyToOne(() => Marchand, (marchand) => marchand.users)
  // marchand: Marchand;

  // @ManyToMany(() => Commune, (commune) => commune.users)
  // @JoinTable({ name: "zone_couverture" })
  // communes: Commune[];

  // @ManyToMany(() => Commande, (commande) => commande.users)
  // commande: Commande[];

  @ManyToOne(() => User, (user) => user.users)
  user: User;

  @OneToMany(() => User, (user) => user.user)
  users: User[];

  @Column({ default: true })
  statut: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
