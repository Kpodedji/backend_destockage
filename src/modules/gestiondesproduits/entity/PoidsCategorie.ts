import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
import { Poids } from "./Poids"
import { Categorie } from "./Categorie"

@Entity()
export class PoidsCategorie {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    poidsId: number

    @Column()
    categorieId: number

    @ManyToOne(() => Poids, (poids) => poids.poidscategories)
    poids: Poids
    
    @ManyToOne(() => Categorie, (categorie) => categorie.poidscategories)
    categorie: Categorie

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


