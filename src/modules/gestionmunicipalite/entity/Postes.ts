import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn,Entity, Unique,PrimaryGeneratedColumn, OneToMany,Timestamp, UpdateDateColumn } from "typeorm";
import { Article } from "../../gestiondesarticles/entity/Article";
import { Organes } from "./Organes";

@Entity()
export class Postes{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:true})
    nomPoste:string;

    @Column({default:0})
    numeroOrdre:number

    @OneToMany(() => Article, (article) => article.menu)
    article: Article[]

    @ManyToOne(()=>Organes, organe=>organe.postes)
    @JoinColumn()
    organe:Organes
    
    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}