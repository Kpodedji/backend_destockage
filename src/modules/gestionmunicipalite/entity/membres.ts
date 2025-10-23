import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn,Unique } from "typeorm";
import { PostMembreMandature } from "./postemembremandature";
@Entity()
export class Membre {
    @PrimaryGeneratedColumn()
    id: number    
    @Column({nullable:false})
    nom: string
    @Column({nullable:false})
    prenom: string
     @Column({nullable:true})
    urlImage:string
    @OneToMany(() => PostMembreMandature, (postemembremandature) => postemembremandature.membre)
    postmembremandatures: PostMembreMandature[]
    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
        

}