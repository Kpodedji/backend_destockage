import { Entity, Column, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { Produit } from "./Produit"
import { Promotion } from "./Promotion"

@Entity()
export class ProduitToPromotion {
    @PrimaryGeneratedColumn()
    public produitToPromotionId: number

    @Column({nullable:false})
    public montant: number

    @Column()
    public produitId: number

    @Column()
    public promotionId: number

    @Column()
    public order: number

    @ManyToOne(() => Produit, (produit) => produit.produitToPromotions)
    public produit: Produit

    @ManyToOne(() => Promotion, (promotion) => promotion.produitToPromotions)
    public promotion: Promotion
}