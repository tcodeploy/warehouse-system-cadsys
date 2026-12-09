import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsModule } from './products/products.module';
import { StockMovementsModule } from './stock-movements/stock-movements.module';
import { PurchaseRequestsModule } from './purchase-requests/purchase-requests.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: '127.0.0.1',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'warehouse',
      autoLoadEntities: true, // Автоматически загружать сущности
      synchronize: true, // Автоматически создавать таблицы (только для разработки)
    }),
    ProductsModule,
    StockMovementsModule,
    PurchaseRequestsModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}