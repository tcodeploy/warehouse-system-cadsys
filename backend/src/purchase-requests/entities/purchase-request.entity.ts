import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { IsNumber, IsEnum, IsBoolean, IsUUID, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Product } from '../../products/entities/product.entity';

export enum RequestStatus {
  NEW = 'new',
  ORDERED = 'ordered',
  RECEIVED = 'received',
  CANCELLED = 'cancelled'
}

@Entity('purchase_requests')
export class PurchaseRequest {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'ID товара' })
  @Column({ type: 'uuid' })
  productId: string;

  // В заявке будет весь объект товара
   @ManyToOne(() => Product, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @ApiProperty()
  @Column({ type: 'int' })
  quantity: number;

  @ApiProperty({ enum: RequestStatus, default: RequestStatus.NEW })
  @Column({ type: 'enum', enum: RequestStatus, default: RequestStatus.NEW })
  status: RequestStatus;

  @ApiProperty()
  @Column({ type: 'boolean', default: false })
  isAuto: boolean;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;
}