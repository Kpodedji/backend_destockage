import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity,JoinTable, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Media } from "./Media";
import { Article } from "./Article";
import { Menu } from "../../gestiondesmenus/entity/Menu";
import { Organisation } from "../../gestionmunicipalite/entity/Organisation";



@Entity()
export class CategorieArticle{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"Le nom est obligatoire"})
    nom:string

    @Column({nullable:true})
    lienExterne:string

    @Column({nullable:false})
    typeCategorie:string

    @Column({nullable:true})
    cout:number
    
    // @Column({unique: true, nullable:false})
    // @IsNotEmpty({message:"Le code est obligatoire"})
    // code:string

    @Column({nullable:true})
    description:string
    
    @Column({nullable:true})
    urlImage:string

    @Column({default:true})
    statut:boolean

    @Column()
    isService:string
   
    @OneToMany(() => Media, (media) => media.typeMedia)
    medias: Media[]

    @OneToMany(() => Article, (article) => article.categorieArticle)
    articles: Article[]
    
    @ManyToOne(()=>CategorieArticle, (categorieArticle)=>categorieArticle.sousCategorieArticles)
    @JoinColumn()
    categorieArticle:CategorieArticle

    @OneToMany(()=>CategorieArticle, (categorieArticle)=>categorieArticle.categorieArticle)
    sousCategorieArticles:CategorieArticle[]

    @ManyToMany(() => Menu, (menu) => menu.categorieArticles) 
    menus: Menu[];

    @OneToMany(() => Organisation, organisation => organisation.categorie)
    organisations: Organisation[];

    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}