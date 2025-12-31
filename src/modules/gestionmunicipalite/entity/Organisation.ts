import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn,Unique } from "typeorm";
import { PostMembreMandature } from "./postemembremandature";
import { Chefquartier } from "../../gestiondeszones/entity/Chefquartier";
import { CategorieArticle } from "../../gestiondesarticles/entity/CategorieArticle";
@Entity()
export class Organisation {
    @PrimaryGeneratedColumn()
    id: number    
    @Column({nullable:false})
    titre: string
    @Column('longtext',{nullable:false})
    description: string
    @Column({nullable:true})

    urlImage:string

    @ManyToOne(() => Organisation, organisation => organisation.organisations, { nullable: true })
    @JoinColumn({ name: "organisationId" })
    organisation: Organisation
    
    @OneToMany(() => Organisation, (organisation) => organisation.organisation, {
    cascade: true,
    })
    organisations: Organisation[];

    @ManyToOne(() => CategorieArticle, (categorie) => categorie.organisations, {
        nullable: true,
        onDelete: "SET NULL",
    })
    @JoinColumn({ name: "categorieId" })
    categorie: CategorieArticle;

    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
        

}