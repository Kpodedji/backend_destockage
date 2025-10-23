import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Membre } from "../../gestionmunicipalite/entity/membres";
import { Mandature } from "../../gestionmunicipalite/entity/mandature";
import { Quartier } from "./Quartier";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";


@Entity('quartier')
export class Chefquartier {
    @PrimaryGeneratedColumn()
    id: number

    // @Column({ nullable: false })
    // @IsNotEmpty({ message: "Le code est obligatoire" })
    // code: string

    @Column({ nullable: false })
    @IsNotEmpty({ message: "Le libellé est obligatoire" })
    libelle: string

    @ManyToOne(() => Membre, (membre) => membre.chefquartiers)
    membre: Membre

    @ManyToOne(() => Mandature, (mandature) => mandature.chefquartiers)
    mandature: Mandature

    @ManyToOne(() => Quartier, (quartier) => quartier.chefquartiers)
    quartier: Quartier

    @CreateDateColumn()
    createdAt: Timestamp

    @UpdateDateColumn()
    updatedAt: Timestamp;

    @DeleteDateColumn()
    deletedAt: Timestamp;
    rapports: any;
}