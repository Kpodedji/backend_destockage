import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
import { Produit } from "./Produit"
import { Categorie } from "./Categorie"
import { IsNotEmpty } from "class-validator"

@Entity()
export class ProduitCategorie {
    @PrimaryGeneratedColumn()
    id: number

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"Le nom est obligatoire"})
    name:string

    @Column()
    produitId: number

    @Column()
    categorieId: number

    
    @ManyToOne(() => Produit, (produit) => produit.produitcategories)
    produit: Produit
    
    @ManyToOne(() => Categorie, (categorie) => categorie.produitcategories)
    categorie: Categorie

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


