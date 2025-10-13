import { IsAlpha, IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Produit } from "./Produit";

@Entity()
export class Collection{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:true})
    name:string

    @Column({unique: true, nullable:true})
    @IsNotEmpty({ message:"Le slug est obligatoire" })
    slug:string

    // @ManyToMany(() => Produit, (produit) => produit.collections)
    // produits: Produit[]

    @ManyToMany(() => Produit, (produit) => produit.collections)
    @JoinTable({name:"collection_products"})
    products: Produit[]

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}