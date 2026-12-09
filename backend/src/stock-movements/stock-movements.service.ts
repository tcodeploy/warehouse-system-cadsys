import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { StockMovement, MovementType } from './entities/stock-movement.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class StockMovementsService {
  constructor(
    @InjectRepository(StockMovement)
    private movementsRepository: Repository<StockMovement>,
    
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    
    // DataSource нужен для ручного управления транзакциями
    private dataSource: DataSource, 
  ) {}

  async processMovement(dto: CreateStockMovementDto) {
    // 1. Создаём QueryRunner для управления транзакцией
    const queryRunner = this.dataSource.createQueryRunner();
    
    // 2. Подключаем и начинаем транзакцию
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 3. Находим товар с блокировкой строки (FOR UPDATE), чтобы два кладовщика не списали один товар одновременно
      const product = await queryRunner.manager.findOne(Product, {
        where: { id: dto.productId },
        lock: { mode: 'pessimistic_write' }, 
      });

      if (!product) {
        throw new NotFoundException(`Товар с ID ${dto.productId} не найден`);
      }

      // 4. Проверяем, хватает ли остатка для расхода
      if (dto.type === MovementType.OUT && product.quantity < dto.quantity) {
        throw new BadRequestException(
          `Недостаточно товара на складе. Остаток: ${product.quantity}, требуется: ${dto.quantity}`
        );
      }

      // 5. Вычисляем новый остаток
      const newQuantity = dto.type === MovementType.IN 
        ? product.quantity + dto.quantity 
        : product.quantity - dto.quantity;

      // 6. Обновляем остаток товара
      await queryRunner.manager.update(Product, product.id, { quantity: newQuantity });

      // 7. Создаём запись в истории движений
      const movement = this.movementsRepository.create({
        productId: dto.productId,
        type: dto.type,
        quantity: dto.quantity,
        comment: dto.comment,
      });
      await queryRunner.manager.save(StockMovement, movement);

      // 8. Подтверждаем транзакцию (коммит)
      await queryRunner.commitTransaction();

      return { 
        success: true, 
        message: `Операция '${dto.type}' успешно выполнена. Новый остаток: ${newQuantity}`,
        newQuantity 
      };

    } catch (error) {
      // 9. Если что-то пошло не так (ошибка валидации, нехватка товара и т.д.) — отменяем ВСЕ изменения
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // 10. Обязательно освобождаем ресурсы QueryRunner
      await queryRunner.release();
    }
  }

  // Получить историю движений (пока просто заглушка для findAll)
  async findAll() {
    return await this.movementsRepository.find({
      order: { createdAt: 'DESC' },
      take: 50, // Последние 50 операций
    });
  }
}