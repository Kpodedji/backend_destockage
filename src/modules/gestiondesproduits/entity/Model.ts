import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Marque } from "./Marque";
import { Categorie } from "./Categorie";
import { Produit } from "./Produit";
import { ModeleCategorie } from "./ModeleCategorie";

@Entity()
export class Model{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"Le nom est obligatoire"})
    nom:string

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"La description est obligatoire"})
    description:string

    @Column({default:true})
    statut:boolean
   
    @OneToMany(() => Produit, (produit) => produit.model)
    produits: Produit[]
    
    @ManyToOne(()=>Marque, (marque)=>marque.models)
    @JoinColumn()
    marque:Marque

    // @ManyToMany(() => Categorie, (categorie) => categorie.models)
    // @JoinTable()
    // categories: Categorie[]

    @OneToMany(() => ModeleCategorie, modelecategorie => modelecategorie.modele)
    modelecategories: ModeleCategorie[];

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}