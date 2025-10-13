import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
import { Produit } from "../../gestiondesproduits/entity/Produit"
import { Commande } from "./commande"

@Entity()
export class ProduitCommande {
    @PrimaryGeneratedColumn()
    id: number

    @Column({nullable:false})
    quantite:number

    @Column({nullable:false})
    montant:number

    @Column({nullable:false})
    prix:number

    @ManyToOne(() => Produit, (produit) => produit.produitCommandes)
    produit: Produit
    
    @ManyToOne(() => Commande, (commande) => commande.produitCommandes)
    commande: Commande

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


