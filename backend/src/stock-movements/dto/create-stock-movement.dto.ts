import { IsString, IsNumber, IsEnum, IsNotEmpty, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MovementType } from '../entities/stock-movement.entity';

export class CreateStockMovementDto {
  @ApiProperty({ description: 'ID товара' })
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ enum: MovementType, description: 'Тип операции: in (приход) или out (расход)' })
  @IsEnum(MovementType)
  @IsNotEmpty()
  type: MovementType;

  @ApiProperty({ description: 'Количество' })
  @IsNumber()
  @Min(1, { message: 'Количество должно быть больше 0' })
  quantity: number;

  @ApiProperty({ description: 'Комментарий или номер документа' })
  @IsString()
  @IsNotEmpty()
  comment: string;
}