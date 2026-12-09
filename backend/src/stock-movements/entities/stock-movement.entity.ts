import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { IsString, IsNumber, IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MovementType {
  IN = 'in',       // Приход
  OUT = 'out',     // Расход
  ADJUSTMENT = 'adjustment' // Корректировка (инвентаризация)
}

@Entity('stock_movements')
export class StockMovement {
  @ApiProperty({ description: 'Уникальный идентификатор движения' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID товара' })
  @IsUUID()
  @IsNotEmpty()
  @Column({ type: 'uuid' })
  productId: string;

  @ApiProperty({ enum: MovementType, description: 'Тип движения' })
  @IsEnum(MovementType)
  @Column({ type: 'enum', enum: MovementType })
  type: MovementType;

  @ApiProperty({ description: 'Количество (всегда положительное число, направление определяет type)' })
  @IsNumber()
  @IsNotEmpty()
  @Column({ type: 'int' })
  quantity: number;

  @ApiProperty({ description: 'Комментарий (например, номер накладной)', required: false })
  @IsString()
  @IsNotEmpty()
  @Column({ type: 'varchar', length: 255, nullable: true })
  comment: string;

  @ApiProperty({ description: 'Дата и время создания' })
  @CreateDateColumn()
  createdAt: Date;
}