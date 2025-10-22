import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn,Unique } from "typeorm";
import { PostArticleMandature } from "./postemembremandature";
@Entity()
export class Mandature {
    @PrimaryGeneratedColumn()
    id: number    
    @Column({nullable:false})
    libelle: string
    @Column({nullable:false})
    dateDebut: Date;
    @Column({nullable:false})
    dateFin: Date;
    @OneToMany(() => PostArticleMandature, (postemembremandature) => postemembremandature.mandature)
    postmembremandatures: PostArticleMandature[]
    @CreateDateColumn()
    createdAt:Timestamp;
    @UpdateDateColumn()
    updatedAt:Timestamp;
    @DeleteDateColumn()
    deletedAt:Timestamp;

}