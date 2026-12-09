import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { IsEmail, IsString, IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum UserRole {
  ADMIN = 'admin',
  STOREKEEPER = 'storekeeper',
  PURCHASER = 'purchaser',
}

@Entity('users')
export class User {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Email для входа' })
  @IsEmail()
  @IsNotEmpty()
  @Column({ type: 'varchar', unique: true })
  email: string;

  @ApiProperty({ description: 'Хеш пароля (bcrypt)' })
  @Column()
  passwordHash: string;

  @ApiProperty({ description: 'Полное имя пользователя' })
  @IsString()
  @IsNotEmpty()
  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  @ApiProperty({ enum: UserRole, description: 'Роль пользователя' })
  @IsEnum(UserRole)
  @Column({ type: 'enum', enum: UserRole, default: UserRole.STOREKEEPER })
  role: UserRole;
}