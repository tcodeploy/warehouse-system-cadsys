import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreatePurchaseRequestDto } from './dto/create-purchase-request.dto';
import { PurchaseRequest, RequestStatus } from './entities/purchase-request.entity';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class PurchaseRequestsService {
  constructor(
    @InjectRepository(PurchaseRequest)
    private requestsRepository: Repository<PurchaseRequest>,
    
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  // Таблица допустимых переходов (диаграмма состояний, рисунок 6)
  private readonly allowedTransitions: Record<RequestStatus, RequestStatus[]> = {
    [RequestStatus.NEW]: [RequestStatus.ORDERED, RequestStatus.CANCELLED],
    [RequestStatus.ORDERED]: [RequestStatus.RECEIVED, RequestStatus.CANCELLED],
    [RequestStatus.RECEIVED]: [],      // терминальное состояние
    [RequestStatus.CANCELLED]: [],     // терминальное состояние
  };

  // Автоматическое формирование заявок
  async generateAutoRequests() {
    const products = await this.productsRepository.find();
    const requestsToCreate: CreatePurchaseRequestDto[] = [];

    for (const product of products) {
      if (product.quantity < product.min_stock) {
        console.log(`\n=== Проверка товара: ${product.name} (id: ${product.id}) ===`);
        console.log(`Остаток: ${product.quantity}, min_stock: ${product.min_stock}`);
        
        // Защита от дублирования: ищем активную заявку (new или ordered)
        const existing = await this.requestsRepository.findOne({
          where: {
            productId: product.id,
            status: In([RequestStatus.NEW, RequestStatus.ORDERED]),
          },
        });
        
        console.log('Найдена существующая заявка:', existing ? `ID: ${existing.id}, статус: ${existing.status}` : 'НЕТ');
        
        if (existing) {
          console.log('⏭️ Пропускаем товар — заявка уже есть');
          continue;
        }

        const orderQuantity = product.max_stock - product.quantity;
        console.log(`✅ Создаём заявку на ${orderQuantity} шт.`);
        
        requestsToCreate.push({
          productId: product.id,
          quantity: orderQuantity > 0 ? orderQuantity : product.min_stock,
          status: RequestStatus.NEW,
          isAuto: true,
        });
      }
    }
    
    if (requestsToCreate.length > 0) {
      console.log(`\n📦 Сохраняем ${requestsToCreate.length} заявок`);
      return await this.requestsRepository.save(requestsToCreate);
    }
    console.log('\n✅ Все товары в достаточном количестве, заявки не требуются');
    return { message: 'Все товары в достаточном количестве, заявки не требуются' };
  }

  async create(createPurchaseRequestDto: CreatePurchaseRequestDto) {
    const newRequest = this.requestsRepository.create(createPurchaseRequestDto);
    return await this.requestsRepository.save(newRequest);
  }

  async findAll() {
    return await this.requestsRepository.find({
      order: { createdAt: 'DESC' },
      relations: { 
        product: true 
      }, 
    });
  }

  //  Смена статуса с валидацией переходов
  async updateStatus(id: string, status: RequestStatus) {
    const request = await this.requestsRepository.findOne({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Заявка с ID ${id} не найдена`);
    }

    const allowed = this.allowedTransitions[request.status];
    if (!allowed.includes(status)) {
      throw new BadRequestException(
        `Недопустимый переход статуса: ${request.status} → ${status}. ` +
        `Разрешённые переходы из «${request.status}»: ${allowed.length ? allowed.join(', ') : 'нет (терминальное состояние)'}`
      );
    }

    request.status = status;
    return await this.requestsRepository.save(request);
  }

  // Заглушки
  findOne(id: string) { return `This action returns a #${id} purchaseRequest`; }
  remove(id: string) { return `This action removes a #${id} purchaseRequest`; }
}