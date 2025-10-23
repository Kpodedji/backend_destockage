import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn,Unique } from "typeorm";
import { PostMembreMandature } from "./postemembremandature";
import { Chefquartier } from "../../gestiondeszones/entity/Chefquartier";
@Entity()
export class Mandature {
    @PrimaryGeneratedColumn()
    id: number    
    @Column({nullable:false})
    libelle: string
    @Column({nullable:false})
    dateDebut: Date;
    @Column({nullable:false})
    dateFin: Date;
    @OneToMany(() => PostMembreMandature, (postemembremandature) => postemembremandature.mandature)
    postmembremandatures: PostMembreMandature[]

    @OneToMany(() =>Chefquartier, (chefquartier) => chefquartier.mandature)
    chefquartiers:Chefquartier[]

    @CreateDateColumn()
    createdAt:Timestamp;
    @UpdateDateColumn()
    updatedAt:Timestamp;
    @DeleteDateColumn()
    deletedAt:Timestamp;

}