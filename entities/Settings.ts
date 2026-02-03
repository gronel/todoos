import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity()
export class Settings {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true })
  userId!: string;

  @Column({ default: "light" })
  theme!: string;

  @Column({ 
    type: "varchar",
    length: 500,
    default: "https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=1920&q=80"
  })
  backgroundImage!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
