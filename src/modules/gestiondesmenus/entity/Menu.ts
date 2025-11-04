import { IsNotEmpty } from "class-validator";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  JoinTable,
  ManyToOne,
  JoinColumn,
  Entity,
  PrimaryGeneratedColumn,
  OneToMany,
  Timestamp,
  UpdateDateColumn,
  ManyToMany
} from "typeorm";
import { Article } from "../../gestiondesarticles/entity/Article";
import { CategorieArticle } from "../../gestiondesarticles/entity/CategorieArticle";
 
 
@Entity()
export class Menu {
  @PrimaryGeneratedColumn()
  id: number;
    
  @Column({ nullable: true })
  icone?: string;
 
  @Column({ nullable: true })
  image?: string;
 
  @Column('longtext', { nullable: false })
  @IsNotEmpty({ message: "Le titre est obligatoire" })
  titre: string;
 
  @Column('longtext', { nullable: false })
  @IsNotEmpty({ message: "Le lien est obligatoire" })
  lien: string;
 
  @Column({ default: 0 })
  position: number;
 
  @OneToMany(() => Article, (article) => article.menu)
  article: Article[];
 
  @ManyToOne(() => Menu, menu => menu.menus, { nullable: true })
  @JoinColumn({ name: "menuId" })
  menu: Menu
 
  @OneToMany(() => Menu, (menu) => menu.menu, {
    cascade: true,
  })
  menus: Menu[];
 
  @ManyToMany(() => CategorieArticle, (categorieArticle) => categorieArticle.menus)
  @JoinTable({
     name: "menu_categorie_article_assoc"
  })
  categorieArticles: CategorieArticle[];
 
  @CreateDateColumn()
  createdAt: Timestamp;
 
  @UpdateDateColumn()
  updatedAt: Timestamp;
 
  @DeleteDateColumn()
  deletedAt: Timestamp;
}