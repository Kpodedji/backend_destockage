import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn,Entity, Unique,PrimaryGeneratedColumn, OneToMany,Timestamp, UpdateDateColumn } from "typeorm";

@Entity()
export class Contact{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:true})
    nomPrenom:string
     
    @Column({nullable:true})
    email:string
     
    @Column({nullable:true})
    objet:string

    @Column({nullable:true})
    telephone: number

   @Column({ type: 'text', nullable: true })
   message: string;

    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}