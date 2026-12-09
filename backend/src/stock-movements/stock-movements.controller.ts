import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { StockMovementsService } from './stock-movements.service';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Складские движения (Приход/Расход)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stock-movements')
export class StockMovementsController {
  constructor(private readonly stockMovementsService: StockMovementsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.STOREKEEPER) // Только админ и кладовщик
  @ApiOperation({ summary: 'Провести приход или расход товара (с транзакцией)' })
  processMovement(@Body() createStockMovementDto: CreateStockMovementDto) {
    return this.stockMovementsService.processMovement(createStockMovementDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.STOREKEEPER)
  @ApiOperation({ summary: 'Получить историю последних 50 движений' })
  findAll() {
    return this.stockMovementsService.findAll();
  }
}