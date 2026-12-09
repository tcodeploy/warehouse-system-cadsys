import { IsNumber, IsEnum, IsBoolean, IsUUID, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RequestStatus } from '../entities/purchase-request.entity';

export class CreatePurchaseRequestDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({ required: false, default: RequestStatus.NEW })
  @IsEnum(RequestStatus)
  @IsOptional()
  status?: RequestStatus;

  @ApiProperty({ required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isAuto?: boolean;
}