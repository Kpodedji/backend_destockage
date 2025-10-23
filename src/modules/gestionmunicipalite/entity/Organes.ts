import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn,Entity, Unique,PrimaryGeneratedColumn, OneToMany,Timestamp, UpdateDateColumn } from "typeorm";
import { Postes } from "./Postes";
 
@Entity()
export class Organes{
    @PrimaryGeneratedColumn()
    id:number;
 
    @Column({nullable:true})
    nom:string
 
    @OneToMany(() => Postes, poste => poste.organe, { cascade: true, onDelete: 'CASCADE' })
    postes: Postes[]
 
    @CreateDateColumn()
    createdAt:Timestamp;
   
    @UpdateDateColumn()
    updatedAt:Timestamp;
 
    @DeleteDateColumn()
    deletedAt:Timestamp;
}
 