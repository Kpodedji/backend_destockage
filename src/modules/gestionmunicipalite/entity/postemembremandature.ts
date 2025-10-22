import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn,Unique } from "typeorm";
import { Membre } from "./membres";
import { Mandature } from "./mandature";
import { Postes } from "./Postes";
@Entity()
export class PostArticleMandature {
     @PrimaryGeneratedColumn()
     id: number  
     @ManyToOne(() => Membre, (membre) => membre.postmembremandatures)
     membre: Membre
     @ManyToOne(() => Mandature, (mandature) => mandature.postmembremandatures)
     mandature: Mandature
     @ManyToOne(() => Postes, (poste) => poste.postmembremandatures)
     poste: Postes
     @CreateDateColumn()
    createdAt:Timestamp;
    @UpdateDateColumn()
    updatedAt:Timestamp;
    @DeleteDateColumn()
    deletedAt:Timestamp;
   
}