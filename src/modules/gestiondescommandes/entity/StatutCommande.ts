import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { SuiviCommande } from "./SuiviCommande";

@Entity()
export class StatutCommande{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:true})
    libelle:string

    @Column({nullable:false})
    ordre:number
    
    @Column({nullable:true})
    icon:string

    @OneToMany(() => SuiviCommande, suivicommande => suivicommande.statutcommande)
    suivicommandes: SuiviCommande[];
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}