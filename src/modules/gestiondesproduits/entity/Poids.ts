import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Categorie } from "./Categorie";
import { PoidsCategorie } from "./PoidsCategorie";
import { Produit } from "./Produit";

@Entity()
export class Poids{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:false, default: 0})
    poidsMin:number

    @Column({nullable:false, default: 0})
    poidsMax:number

    @Column({default:false})
    statut:boolean
    
    // @ManyToMany(() => Categorie, (categorie) => categorie.poids)
    // @JoinTable()
    // categories: Categorie[]
    
    @OneToMany(() => PoidsCategorie, poidscategorie => poidscategorie.poids)
    poidscategories: PoidsCategorie[];

    // @OneToMany(() => Produit, produit => produit.poids)
    // produits: Produit[];

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}