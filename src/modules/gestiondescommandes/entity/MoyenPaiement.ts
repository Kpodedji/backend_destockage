import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Commande } from "./commande";


@Entity()
export class MoyenPaiement{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"Le libellé est obligatoire"})
    libelle:string

    @Column({nullable:true})
    description:string

    @Column({default:false})
    statut:boolean
   
    @OneToMany(() => Commande, (commande) => commande.moyenPaiement)
    commandes: Commande[]
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}