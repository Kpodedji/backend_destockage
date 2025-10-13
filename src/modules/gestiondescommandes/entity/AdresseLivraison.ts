import { IsNotEmpty } from "class-validator";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Timestamp,
  UpdateDateColumn,
} from "typeorm";
import { Commande } from "./commande";
import { Client } from "./Client";
import { Commune } from "../../gestiondeszones/entity/Communes";
import { Pays } from "../../gestiondespays/entity/Pays";

@Entity()
export class AdresseLivraison {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  @IsNotEmpty({ message: "L'adresse est obligatoire" })
  adresse: string;

  @Column({ nullable: true })
  contactUrgent: string;

  // @Column({nullable:true})
  // pays:string

  @Column({ nullable: true })
  codePostal: string;

  @Column({ nullable: true })
  appartement: string;

  @Column({ nullable: true })
  pourPro: boolean;

  @Column({ nullable: true })
  ville: string;

  @Column()
  email: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Client, (client) => client.adressesLivraison)
  client: Client;

  @ManyToOne(() => Pays, (pays) => pays.adressesLivraisons)
  pays: Pays;

  @ManyToOne(() => Commune, (commune) => commune.adresseLivraisons)
  commune: Commune;

  @OneToMany(() => Commande, (commande) => commande.adresseLivraison)
  commandes: Commande[];

  @CreateDateColumn()
  createdAt: Timestamp;

  @UpdateDateColumn()
  updatedAt: Timestamp;

  @DeleteDateColumn()
  deletedAt: Timestamp;
}
