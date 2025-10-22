import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn,Entity, Unique,PrimaryGeneratedColumn, OneToMany,Timestamp, UpdateDateColumn } from "typeorm";

@Entity()
export class Partenaires{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:true})
    nom:string
    
    @Column({nullable:true})
    urlImage:string;
    
    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}