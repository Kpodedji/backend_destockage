import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { ProduitCommande } from "./ProduitCommande";
import { Coupon } from "./Coupon";
import { Client } from "./Client";
import { MoyenPaiement } from "./MoyenPaiement";
import { ModeLivraison } from "./ModeLivraison";
import { AdresseLivraison } from "./AdresseLivraison";
import { SuiviCommande } from "./SuiviCommande";
import { User } from "../../gestiondesutilisateurs/entity/user.entity";


@Entity()
export class Commande{
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:false})
    @IsNotEmpty({message:"La réfrence est obligatoire"})
    refCommande:string

    @Column()
    dateCommande:Date

    @Column({default:0})
    montantTotal:number

    @Column({default:0})
    montantLivraison:number

    @Column({default:0, type:'float', precision:10, scale:2})
    montantPayer:number

    @Column({default:'-'})
    canal:string

    @Column({default:0, type:'float', precision:10, scale:2})
    remise:number

    @Column({nullable:true})
    montantTotalApresRemise:number

    @Column({nullable:true})
    refPaiement:string

    @Column({nullable:true})
    statutPaiement:string
 
    @OneToMany(() => ProduitCommande, produitCommande => produitCommande.commande)
    produitCommandes: ProduitCommande[];

    @ManyToOne(() => Coupon, (coupon) => coupon.commandes)
    coupon: Coupon

    @ManyToOne(() => Client, (client) => client.commandes)
    client: Client

    @ManyToOne(() => MoyenPaiement, (moyenPaiement) => moyenPaiement.commandes)
    moyenPaiement: MoyenPaiement

    @ManyToOne(() => ModeLivraison, (modeLivraison) => modeLivraison.commandes)
    modeLivraison: ModeLivraison

    @ManyToOne(() => AdresseLivraison, (adresseLivraison) => adresseLivraison.commandes)
    adresseLivraison: AdresseLivraison

    @OneToMany(() => SuiviCommande, suivicommande => suivicommande.commande)
    suivicommandes: SuiviCommande[];

    @ManyToMany(() => User, (user) => user.commande)
    @JoinTable({ name: "commande_livreur" })
    users: User[];

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}