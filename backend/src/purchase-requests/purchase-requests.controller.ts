import { Controller, Get, Post, Body, Patch, Param, UseGuards, BadRequestException } from '@nestjs/common';
import { PurchaseRequestsService } from './purchase-requests.service';
import { CreatePurchaseRequestDto } from './dto/create-purchase-request.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RequestStatus } from './entities/purchase-request.entity';

@ApiTags('Заявки на закупку')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('purchase-requests')
export class PurchaseRequestsController {
  constructor(private readonly purchaseRequestsService: PurchaseRequestsService) {}

  @Post('auto-generate')
  @Roles(UserRole.ADMIN, UserRole.PURCHASER)
  @ApiOperation({ summary: 'АВТО: Сформировать заявки для товаров с остатком < min_stock' })
  generateAuto() {
    return this.purchaseRequestsService.generateAutoRequests();
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PURCHASER)
  create(@Body() createPurchaseRequestDto: CreatePurchaseRequestDto) {
    return this.purchaseRequestsService.create(createPurchaseRequestDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.PURCHASER, UserRole.STOREKEEPER)
  findAll() {
    return this.purchaseRequestsService.findAll();
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.PURCHASER)
  @ApiOperation({ summary: 'Изменить статус заявки (new -> ordered -> received)' })
  updateStatus(@Param('id') id: string, @Body() body: UpdateStatusDto) {
    // Защита от пустого тела запроса
    if (!body || !body.status) {
      throw new BadRequestException('Тело запроса должно содержать поле "status"');
    }
    return this.purchaseRequestsService.updateStatus(id, body.status);
  }
}