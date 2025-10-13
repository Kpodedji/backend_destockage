import { Entity, PrimaryGeneratedColumn, Column, DeleteDateColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, Timestamp, Unique } from "typeorm"
// import { Client } from "../../gestiondescommandes/entity/Client"
import { IsEmpty, IsNotEmpty } from "class-validator"

@Entity()
export class ContactUser {
    @PrimaryGeneratedColumn()
    id: number

    @Column({nullable:false})
    @IsNotEmpty({message:"Le numéro n'est pas renseigné"})
    numero: string

    @CreateDateColumn()
    createdAt:Date;

    @UpdateDateColumn()
    updatedAt:Date;

    @DeleteDateColumn()
    deletedAt:Date;
}


