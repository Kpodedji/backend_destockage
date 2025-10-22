import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn,Entity, Unique,PrimaryGeneratedColumn, OneToMany,Timestamp, UpdateDateColumn } from "typeorm";
import { Article } from "../../gestiondesarticles/entity/Article";
import { Organes } from "./Organes";
import { PostArticleMandature } from "./postemembremandature";
@Entity()
export class Postes{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:true})
    nomPoste:string;
    @Column({default:0})
    numeroOrdre:number
    @ManyToOne(()=>Organes, organe=>organe.postes)
    @JoinColumn()
    organe:Organes
    @OneToMany(() => PostArticleMandature, (postemembremandature) => postemembremandature.poste)
    postmembremandatures: PostArticleMandature[]
    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}