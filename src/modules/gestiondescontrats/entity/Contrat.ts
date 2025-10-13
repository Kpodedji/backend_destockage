import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";
import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
import { Categorie } from "../../gestiondesproduits/entity/Categorie";


@Entity()
export class Contrat{
    @PrimaryGeneratedColumn()
    id:number
    
    @Column({nullable:true})
    urlImage:string

    @Column({nullable:false})
    @IsNotEmpty({message:"Le taux est obligatoire"})
    tauxEconomique:number

    @Column({default:"-"})
    infosSupplementaire:string

    @Column()
    userMax:number

    @Column()
    produitMax:number

    @Column()
    dateEffet:Date

    //Durée en mois
    @Column()
    dureeContrat:number

    @ManyToOne(()=>Marchand, (marchand)=>marchand.contrats)
    @JoinColumn()
    marchand:Marchand

    @ManyToMany(() => Categorie, (category) => category.contrats)
    @JoinTable({name:"contrat_categories"})
    categories: Categorie[]

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}