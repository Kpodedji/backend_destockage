import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
import { Taille } from "./Taille"
import { Categorie } from "./Categorie"

@Entity()
export class TailleCategorie {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    tailleId: number

    @Column()
    categorieId: number

    @ManyToOne(() => Taille, (taille) => taille.taillecategories)
    taille: Taille
    
    @ManyToOne(() => Categorie, (categorie) => categorie.taillecategories)
    categorie: Categorie

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


