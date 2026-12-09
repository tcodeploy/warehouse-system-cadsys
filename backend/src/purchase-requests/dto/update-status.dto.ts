import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RequestStatus } from '../entities/purchase-request.entity';

export class UpdateStatusDto {
  @ApiProperty({
    description: 'Новый статус заявки',
    enum: RequestStatus,
    example: RequestStatus.ORDERED,
  })
  @IsEnum(RequestStatus)
  @IsNotEmpty()
  status: RequestStatus;
}