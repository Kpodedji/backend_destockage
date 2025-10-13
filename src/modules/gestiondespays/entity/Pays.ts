import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { AdresseLivraison } from "../../gestiondescommandes/entity/AdresseLivraison";

@Entity()
export class Pays{
    @PrimaryGeneratedColumn()
    id:number    

    @Column({unique: true , nullable:false})
    @IsNotEmpty({message:"Le code est obligatoire"})
    code:string

    @Column({unique: true , nullable:false})
    @IsNotEmpty({message:"L'alpha2 est obligatoire"})
    alpha2:string

    @Column({unique: true , nullable:false})
    @IsNotEmpty({message:"L'alpha3 est obligatoire"})
    alpha3:string

    @Column({unique: true , nullable:false})
    @IsNotEmpty({message:"Le nom en anglais est obligatoire"})
    nom_en_gb:string

    @Column({unique: true , nullable:false})
    @IsNotEmpty({message:"Le nom en français est obligatoire"})
    nom_fr_fr:string

    @Column({default:0})
    @IsNotEmpty({message:"Le tarif est obligatoire"})
    tarifs:number

    @ManyToOne(()=> AdresseLivraison, (adresseLivraison)=>adresseLivraison.pays)
    adressesLivraisons:AdresseLivraison

    @CreateDateColumn()
    createdAt:Timestamp
    
    @UpdateDateColumn()
    updatedAt:Timestamp;

    @DeleteDateColumn()
    deletedAt:Timestamp;
}