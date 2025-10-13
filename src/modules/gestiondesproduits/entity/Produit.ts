import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Categorie } from "./Categorie";
import { Taille } from "./Taille";
import { Model } from "./Model";
import { Marque } from "./Marque";
import { Couleur } from "./Couleur";
import { Promotion } from "./Promotion";
import { ProduitToPromotion } from "./ProduitToPromotion";
import { Marchand } from "../../gestiondesmarchands/entity/Marchand";
import { ProduitCommande } from "../../gestiondescommandes/entity/ProduitCommande";
import { Collection } from "./Collection";
import { Media } from "../../gestiondesarticles/entity/Media";
import { ProduitCategorie } from "./ProduitCategorie";
import { Poids } from "./Poids";
import { Avis } from "./Avis";

@Entity()
export class Produit{
    @PrimaryGeneratedColumn()
    id:number
    
    @Column({unique: true, nullable:true})
    @IsNotEmpty({message:"Le titre est obligatoire"})
    title:string

    @Column({nullable:true})
    urlImage:string

    @Column({default:false})
    is_sale:boolean

    @Column({default:false})
    is_active:boolean

    @Column({default:"-"})
    vendor:string

    @Column({nullable:true})
    price:number

    @Column({default:0})
    sale_price:number

    @Column({default:false})
    is_featured:boolean

    @Column({default:false})
    is_hot:boolean

    @Column({default:false})
    is_out_of_stock:boolean

    @Column({default:0})
    review:number

    @Column({default:0})
    depot:number

    @Column({default:0})
    inventory:number

    @Column({unique: true,nullable:true})
    slug:string

    @Column({nullable:true})
    lien:string

    @Column({nullable:true})
    numeroSerie:string

    @Column('longtext', {nullable:true})
    smallDescription:string

    @Column('longtext', {nullable:true})
    description:string
    
    @Column({nullable:true})
    prixPromo:number

    @Column()
    estPromo:boolean

    @Column()
    statut:boolean

    @Column({nullable:true})
    quantite:number

    @Column({nullable:true})
    prixAchat:number

    @Column({nullable:true})
    quantiteRupture:number

    @Column({nullable:true})
    seuilAlerte:number

    @Column({nullable:true})
    garantie:string

    @Column({nullable:true})
    dateAjout:string

    @Column({nullable:false})
    poids:number

    @OneToMany(() => ProduitCategorie, produitcategorie => produitcategorie.produit)
    produitcategories: ProduitCategorie[];

    @ManyToOne(()=>Taille, (taille)=>taille.produits)
    @JoinColumn()
    taille:Taille
    
    @ManyToOne(()=>Model, (model)=>model.produits)
    @JoinColumn()
    model:Model


    @ManyToMany(()=>Marque, (marque)=>marque.products)
    @JoinTable({name:"products_brands"})
    brands:Marque

    @ManyToMany(() => Categorie, (category) => category.products)
    @JoinTable({name:"product_categories"})
    categories: Categorie

    @ManyToOne(()=>Couleur, (couleur)=>couleur.produits)
    @JoinColumn()
    couleur:Couleur

    @OneToMany(() => Avis, (avis) => avis.produit)
    avis: Avis[]

    @ManyToMany(() => Promotion, (promotion) => promotion.products)
    @JoinTable({name:"product_promotions"})
    promotions: Promotion
    
    @OneToMany(() => ProduitToPromotion, produitToPromotion => produitToPromotion.produit)
    produitToPromotions: ProduitToPromotion[];

    @ManyToOne(()=>Marchand, (marchand)=>marchand.produits)
    @JoinColumn()
    marchand:Marchand

    @OneToMany(() => ProduitCommande, produitCommande => produitCommande.produit)
    produitCommandes: ProduitCommande[];

    @ManyToMany(() => Collection, (collection) => collection.products)
    collections: Collection

    @OneToMany(() => Media, (images) => images.produit)
    images: Media[]

    @OneToOne(() => Media, (thumbnail) => thumbnail.fproduit)
    thumbnail:Media

    @OneToMany(() => Promotion, promo => promo.produit)
    promos: Promotion[];

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}