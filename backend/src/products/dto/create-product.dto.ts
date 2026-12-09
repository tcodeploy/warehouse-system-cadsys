import { IsString, IsNumber, IsOptional, Min, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ description: 'Название товара' })
  @IsString()
  @IsNotEmpty({ message: 'Название товара обязательно' })
  name: string;

  @ApiProperty({ description: 'Артикул (SKU)' })
  @IsString()
  @IsNotEmpty({ message: 'Артикул (SKU) обязателен' })
  sku: string;

  @ApiProperty({ description: 'Текущий остаток на складе' })
  @IsNumber()
  @Min(0, { message: 'Остаток не может быть отрицательным' })
  quantity: number;

  @ApiProperty({ description: 'Минимальный остаток для автозаявки' })
  @IsNumber()
  @Min(0, { message: 'Минимальный остаток не может быть отрицательным' })
  min_stock: number;

  @ApiProperty({ description: 'Название поставщика', required: false })
  @IsOptional()
  @IsString()
  supplier?: string;

  @ApiProperty({ description: 'Закупочная цена' })
  @IsNumber()
  @Min(0, { message: 'Цена не может быть отрицательной' })
  price: number;
}