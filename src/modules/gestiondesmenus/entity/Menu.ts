import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn,Entity, Unique,PrimaryGeneratedColumn, OneToMany,Timestamp, UpdateDateColumn } from "typeorm";
import { Article } from "../../gestiondesarticles/entity/Article";

@Entity()
export class Menu{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({nullable:true})
    icone:string

    @Column('longtext', {nullable:false})
    @IsNotEmpty({message:"Le titre est obligatoire"})
    titre:string
    
    @Column('longtext', {nullable:false})
    @IsNotEmpty({message:"Le lien est obligatoire"})
    lien:string

    @Column({default:0})
    position:number

    @OneToMany(() => Article, (article) => article.menu)
    article: Article[]

    @ManyToOne(()=>Menu, menu=>menu.menus)
    @JoinColumn({ name: "menuId" })
    menu:Menu
    
    @OneToMany(() => Menu, (menu) => menu.menu, {
    cascade: true, 
    })
    menus: Menu[];

    
    @CreateDateColumn()
    createdAt:Timestamp;
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}