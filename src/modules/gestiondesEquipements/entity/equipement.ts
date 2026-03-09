import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from "typeorm";
import { IsNotEmpty, Min } from "class-validator";
import { Salle } from "../../gestiodesSalles/entity/salle";

// ✅ TypeEquipement intégré dans le même fichier
import {
  Entity as EntityDec,
  PrimaryGeneratedColumn as PGC,
  Column as Col,
  OneToMany,
  CreateDateColumn as CDC,
  UpdateDateColumn as UDC,
  DeleteDateColumn as DDC,
} from "typeorm";
import { IsNotEmpty as INN } from "class-validator";

@EntityDec()
export class TypeEquipement {

  @PGC()
  id: number;

  @Col({ nullable: false, unique: true })
  @INN({ message: "Le nom du type est obligatoire" })
  nom: string; // ex: Ordinateur, Projecteur, Climatiseur

  @OneToMany(() => Equipement, eq => eq.typeEquipement)
  equipements: Equipement[];

  @CDC()
  createdAt: Date;

  @UDC()
  updatedAt: Date;

  @DDC()
  deletedAt: Date;
}

@Entity()
export class Equipement {

  @PrimaryGeneratedColumn()
  id: number;

  // ✅ Relation vers TypeEquipement (remplace Nomequipement)
  @ManyToOne(() => TypeEquipement, type => type.equipements)
  @JoinColumn({ name: "typeEquipementId" })
  typeEquipement: TypeEquipement;

  @Column()
  @IsNotEmpty({ message: "Le type d'équipement est obligatoire" })
  typeEquipementId: number;

  // ✅ Relation vers Salle
  @ManyToOne(() => Salle, salle => salle.equipements)
  @JoinColumn({ name: "salleId" })
  salle: Salle;

  @Column()
  @IsNotEmpty({ message: "La salle est obligatoire" })
  salleId: number;

  // ✅ Quantité — remplace les lignes dupliquées
  @Column({ default: 1 })
  @Min(1, { message: "La quantité doit être au moins 1" })
  quantite: number;

  @Column({ default: "fonctionnel" })
  etat: string; // fonctionnel / non fonctionnel

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}