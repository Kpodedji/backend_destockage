import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Model } from "./Model";
import { Produit } from "./Produit";
import { Categorie } from "./Categorie";
import { MarqueCategorie } from "./MarqueCategorie";



@Entity()
export class Marque{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true, nullable:true})
    @IsNotEmpty({message:"Le nom est obligatoire"})
    name:string

    @Column({unique: true,nullable:true})
    slug:string

    @Column({unique: true, nullable:true})
    description:string

    @Column({default:false})
    statut:boolean
   
    // @OneToMany(() => Produit, (produit) => produit.marque)
    // produits: Produit[]
    @OneToMany(()=>Model, (model)=>model.marque)
    models:Model[]

    @ManyToMany(() => Produit, (produit) => produit.brands)
    products: Produit[]
    
    // @ManyToMany(() => Categorie, (categorie) => categorie.marques)
    // @JoinTable()
    // categories: Categorie[]

    @OneToMany(() => MarqueCategorie, marquecategorie => marquecategorie.marque)
    marquecategories: MarqueCategorie[];
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}