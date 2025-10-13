import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Commande } from "./commande";
import { StatutCommande } from "./StatutCommande";

@Entity()
export class SuiviCommande{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:true})
    dateSuivi:Date

    @Column({nullable:true})
    observation:string

    @ManyToOne(() => Commande, (commande) => commande.suivicommandes)
    // @JoinColumn({ name: 'statutcommande_commande' })
    commande: Commande;

    @ManyToOne(() => StatutCommande, (statutcommande) => statutcommande.suivicommandes)
    // @JoinColumn({ name: 'statutcommande_statutcommande' })
    statutcommande: StatutCommande;

    @Column({default:false})
    statut:boolean
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}