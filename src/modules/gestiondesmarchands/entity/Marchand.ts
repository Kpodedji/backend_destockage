import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, Timestamp, Unique, UpdateDateColumn } from "typeorm";
import { SecteurActivite } from "./SecteurActivite";
import { Produit } from "../../gestiondesproduits/entity/Produit";
import { Contrat } from "../../gestiondescontrats/entity/Contrat";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";
import { Role } from "../../gestiondesutilisateurs/entity/role.entity";


@Entity()
export class Marchand{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:true})
    codeMarchand:string

    @Column({nullable:true})
    nom:string

    @Column({nullable:false})
    prenom:string

    @Column({default:true})
    statut:boolean;

    @Column({nullable:false})
    typeMarchand:string

    @Column({nullable:true})
    raisonSocial:string

    @Column({nullable:true})
    rccm:string
   
    @Column({nullable:true})
    ifu:string

    @Column({nullable:false})
    telephone:string

    @Column({nullable:true})
    email:string

    @Column({nullable:true})
    adresseResidence:string

    @Column({nullable:true})
    adresseBoutique:string

    @Column({default:false})
    type:boolean;

    @OneToMany(() => Produit, (produit) => produit.marchand)
    produits: Produit[]
    
    @ManyToOne(()=>SecteurActivite, secteurActivite=>secteurActivite.marchands)
    @JoinColumn()
    secteurActivite:SecteurActivite

    @OneToMany(() => Contrat, (contrat) => contrat.marchand)
    contrats: Contrat[]
    
    // @OneToOne(() => User, user => user.marchand)
    // user: User;

    @OneToMany(() => User, user => user.marchand)
    users: User[];

    // @OneToOne(() => User, user => user.marchand)
    // @JoinColumn()
    // user: User;
    
    @OneToMany(() => Role, role => role.marchand)
    roles: Role[];
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}