import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
import { Marque } from "./Marque"
import { Categorie } from "./Categorie"

@Entity()
export class MarqueCategorie {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    marqueId: number

    @Column()
    categorieId: number

    @ManyToOne(() => Marque, (marque) => marque.marquecategories)
    marque: Marque
    
    @ManyToOne(() => Categorie, (categorie) => categorie.marquecategories)
    categorie: Categorie

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


