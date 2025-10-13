import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Produit } from "../../gestiondesproduits/entity/Produit";
import { Commande } from "./commande";
import { AdresseLivraison } from "./AdresseLivraison";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";
import { ContactUser } from "../../gestiondesutilisateurs/entity/ContactUser";


@Entity()
export class Client{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:false})
    @IsNotEmpty({message:"Le nom est obligatoire"})
    nomComplet:string

    // @Column({nullable:false})
    // prenom:string

    @Column({nullable:true})
    telephone:string

    @Column({nullable:false, unique:true})
    email:string

    @Column({nullable:true})
    sexe:string

    @Column({nullable:true})
    numCompte:string

    @Column({nullable:true})
    dateExpiration:boolean

    @Column({nullable:true})
    typeCarte:string
   
    @OneToMany(() => Commande, (commande) => commande.client)
    commandes: Commande[]
    
    @OneToMany(() => AdresseLivraison, (adresseLivraison) => adresseLivraison.client)
    adressesLivraison: AdresseLivraison[]

    @OneToOne(() => User, user => user.client)
    user: User;


    
    @OneToMany(() => ContactUser, contact => contact.client)
    contacts:ContactUser[]
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}