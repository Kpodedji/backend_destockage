import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Produit } from "./Produit";

@Entity()
export class Avis{
    @PrimaryGeneratedColumn()
    id:number

    @Column()
    nom:string

    @Column()
    email:string

    @Column()
    contenu:string

    @Column({default:0})
    note:number

    @Column({default:true})
    statut:boolean
   
    @ManyToOne(()=>Produit, (produit)=>produit.avis)
    @JoinColumn()
    produit:Produit

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}