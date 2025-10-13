import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Categorie } from "./Categorie";
import { Produit } from "./Produit";
import { TailleCategorie } from "./TailleCategorie";

@Entity()
export class Taille{
    @PrimaryGeneratedColumn()
    id:number

    @Column({default:false})
    statut:boolean

    @Column({nullable:true})
    tailleMin:number

    @Column({nullable:true})
    tailleMax:number
   
    @OneToMany(() => Produit, (produit) => produit.taille)
    produits: Produit[]
    
    // @ManyToMany(() => Categorie, (categorie) => categorie.tailles)
    // @JoinTable()
    // categories: Categorie[]
    
    @OneToMany(() => TailleCategorie, taillecategorie => taillecategorie.taille)
    taillecategories: TailleCategorie[];

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}