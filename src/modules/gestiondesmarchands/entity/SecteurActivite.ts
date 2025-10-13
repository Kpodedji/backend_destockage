import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Marchand } from "./Marchand";


@Entity()
export class SecteurActivite{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"Le libellé est obligatoire"})
    libelle:string

    @Column({nullable:true})
    description:string

    @Column({default:false})
    statut:boolean;
   
    @OneToMany(() => Marchand, (marchand) => marchand.secteurActivite)
    marchands: Marchand[]
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}