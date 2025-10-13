import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, Unique, UpdateDateColumn } from "typeorm";
import { Commande } from "./commande";



@Entity()
export class Coupon{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:false})
    code:string

    @Column({nullable:false})
    valeur:string

    @Column({nullable:false})
    montant:number

    @Column({nullable:false})
    type:string

    @Column({default:false})
    statut:boolean

    @Column({nullable:true})
    description:string

    @Column({nullable:true})
    dateDebut:Date

    @Column({nullable:true})
    dateFin:Date
 
    @OneToMany(() => Commande, commande => commande.coupon)
    commandes: Commande[];

    @Column({nullable:true})
    useMax:number

    @Column({nullable:true})
    montantMax:number
   
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}