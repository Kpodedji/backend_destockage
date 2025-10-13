import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Produit } from "./Produit";
import { ProduitToPromotion } from "./ProduitToPromotion";

@Entity()
export class Promotion{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:true})
    nomPromo:string
    
    @Column()
    price:number

    @Column()
    sale_price: number;

    // @Column({nullable:false})
    // taux:number

    @Column({nullable:true})
    dateDebut:Date

    @Column({nullable:true})
    dateFin:Date

    @Column({default:false})
    statut:boolean    

    @ManyToOne(() => Produit, produit => produit.promos)
    produit: Produit;
    
    @ManyToMany(() => Produit, (produit) => produit.promotions)
    products: Produit[]

    @OneToMany(() => ProduitToPromotion, produitToPromotion => produitToPromotion.promotion)
    produitToPromotions: ProduitToPromotion[];

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}