import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
import { Categorie } from "./Categorie"
import { Model } from "./Model"

@Entity()
export class ModeleCategorie {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    modeleId: number

    @Column()
    categorieId: number

    @ManyToOne(() => Model, (modele) => modele.modelecategories)
    modele: Model
    
    @ManyToOne(() => Categorie, (categorie) => categorie.modelecategories)
    categorie: Categorie

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


