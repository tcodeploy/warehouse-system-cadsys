import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
// 1. Добавили @Min сюда:
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';
// 2. Добавили @ApiProperty отсюда:
import { ApiProperty } from '@nestjs/swagger';

@Entity('products') // Имя таблицы в БД
export class Product {
  @ApiProperty({ description: 'Уникальный идентификатор товара' })
  @PrimaryGeneratedColumn('uuid') // UUID будет генерироваться автоматически
  id: string;

  @ApiProperty({ description: 'Название товара' })
  @Column({ type: 'varchar', length: 200 })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Артикул (уникальный)' })
  @Column({ type: 'varchar', length: 50, unique: true })
  @IsString()
  sku: string;

  @ApiProperty({ description: 'Текущий остаток на складе' })
  @Column({ type: 'int', default: 0 })
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'Минимальный остаток (триггер для автозаявки)' })
  @IsNumber()
  @Min(0, { message: 'Минимальный остаток не может быть отрицательным' })
  @Column({ type: 'int', default: 10 })
  min_stock: number;

  @ApiProperty({ description: 'Максимальный желаемый остаток' })
  @IsNumber()
  @Min(0, { message: 'Максимальный остаток не может быть отрицательным' })
  @Column({ type: 'int', default: 50 })
  max_stock: number;

  @ApiProperty({ description: 'Название поставщика', required: false })
  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  @IsString()
  supplier: string;

  @ApiProperty({ description: 'Закупочная цена' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  @IsNumber()
  price: number;
}