import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Produit } from "./Produit";
import { MarqueCategorie } from "./MarqueCategorie";
import { ModeleCategorie } from "./ModeleCategorie";
import { TailleCategorie } from "./TailleCategorie";
import { PoidsCategorie } from "./PoidsCategorie";
import { ProduitCategorie } from "./ProduitCategorie";
import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
import { Contrat } from "../../gestiondescontrats/entity/Contrat";

@Entity()
export class Categorie{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true,nullable:false})
    @IsNotEmpty({message:"Le nom de la catégorie est obligatoire"})
    name:string

    @Column({nullable:true})
    urlImage:string

    @Column({unique: true,nullable:true})
    slug:string

    @Column({nullable:true})
    description:string

    @Column({default:false})
    statut:boolean

    @Column({default:false})
    is_top:boolean
   
    // @OneToMany(() => Produit, (produit) => produit.categorie)
    // produits: Produit[]
    
    @ManyToMany(() => Produit, (produit) => produit.categories)
    products: Produit[]
    
    @ManyToOne(()=>Categorie, categorie=>categorie.categories)
    @JoinColumn()
    categorie:Categorie

    @OneToMany(()=>Categorie, (categorie)=>categorie.categorie)
    categories:Categorie[]

    // @ManyToMany(() => Taille, (taille) => taille.categories)
    // tailles: Taille[]

    // @ManyToMany(() => Poids, (poids) => poids.categories)
    // poids: Poids[]

    // @ManyToMany(() => Model, (model) => model.categories)
    // models: Model[]
    
    // @ManyToMany(() => Marque, (marque) => marque.categories)
    // marques: Marque[]

    @OneToMany(() => ProduitCategorie, produitcategorie => produitcategorie.produit)
    produitcategories: ProduitCategorie[];

    @OneToMany(() => MarqueCategorie, marquecategorie => marquecategorie.marque)
    marquecategories: MarqueCategorie[];

    @OneToMany(() => ModeleCategorie, modelecategorie => modelecategorie.modele)
    modelecategories: ModeleCategorie[];

    @OneToMany(() => TailleCategorie, taillecategorie => taillecategorie.taille)
    taillecategories: TailleCategorie[];

    @OneToMany(() => PoidsCategorie, poidscategorie => poidscategorie.poids)
    poidscategories: PoidsCategorie[];

    @ManyToMany(() => Contrat, (contrat) => contrat.categories)
    contrats: Contrat[]


    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}