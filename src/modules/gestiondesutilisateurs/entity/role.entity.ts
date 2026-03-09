import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  DeleteDateColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
} from "typeorm";

import { RolePermission } from "./RolePermission.entity";
import { User } from "./user.entity";
import { IsNotEmpty } from "class-validator";

@Entity()
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, unique: true })
  @IsNotEmpty({ message: "Le nom est une propriété requise." })
  nom: string;

  @Column({ nullable: false, unique: true })
  @IsNotEmpty({ message: "La description est une propriété requise." })
  description: string;

  // ✅ Flag admin — indépendant du nom du rôle
  @Column({ default: false })
  isAdmin: boolean;

  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role, {
    cascade: true,
  })
  rolePermissions: RolePermission[];

  @ManyToMany(() => User, (user) => user.roles)
  users: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}