import { IsNotEmpty } from "class-validator";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn,Unique } from "typeorm";
import { Membre } from "./membres";
import { Mandature } from "./mandature";
import { Postes } from "./Postes";
@Entity()
export class PostMembreMandature {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Membre, (membre) => membre.postmembremandatures)
  @JoinColumn({ name: "membreId" })    // ← adapte au nom réel trouvé dans ta BD
  membre: Membre;

  @ManyToOne(() => Mandature, (mandature) => mandature.postmembremandatures)
  @JoinColumn({ name: "mandatureId" }) // ← adapte au nom réel
  mandature: Mandature;

  @ManyToOne(() => Postes, (poste) => poste.postmembremandatures)
  @JoinColumn({ name: "posteId" })     // ← adapte au nom réel
  poste: Postes;

  @CreateDateColumn()
  createdAt: Timestamp;

  @UpdateDateColumn()
  updatedAt: Timestamp;

  @DeleteDateColumn()
  deletedAt: Timestamp;
}
