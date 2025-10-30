import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { Media } from "./Media";
import { Article } from "./Article";



@Entity()
export class Service{
    @PrimaryGeneratedColumn()
    id:number

    @Column({unique: true, nullable:false})
    @IsNotEmpty({message:"Le nom est obligatoire"})
    nom:string

    @Column({nullable:true})
    lienExterne:string

    @Column({nullable:false})
    typeService:string

    @Column({nullable:true})
    cout:string
    
    // @Column({unique: true, nullable:false})
    // @IsNotEmpty({message:"Le code est obligatoire"})
    // code:string

    @Column({nullable:true})
    description:string
    
    @Column({nullable:true})
    urlIcone:string

    @Column({default:true})
    statut:boolean

    // @Column()
    // isService:string
   
    // @OneToMany(() => Media, (media) => media.typeMedia)
    // medias: Media[]

    // @OneToMany(() => Article, (article) => article.categorieArticle)
    // articles: Article[]
    
    @ManyToOne(()=>Service, (service)=>service.sousServices)
    @JoinColumn()
    service:Service

    @OneToMany(()=>Service, (service)=>service.service)
    sousServices:Service[]
    
    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}