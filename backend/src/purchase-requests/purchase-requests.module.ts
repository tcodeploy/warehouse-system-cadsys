import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchaseRequestsService } from './purchase-requests.service';
import { PurchaseRequestsController } from './purchase-requests.controller';
import { PurchaseRequest } from './entities/purchase-request.entity';
import { Product } from '../products/entities/product.entity'; // <-- Важно!

@Module({
  imports: [
    TypeOrmModule.forFeature([PurchaseRequest, Product]), // <-- Добавили Product
  ],
  controllers: [PurchaseRequestsController],
  providers: [PurchaseRequestsService],
})
export class PurchaseRequestsModule {}