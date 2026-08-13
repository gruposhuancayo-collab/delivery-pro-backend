import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { EstadoOrden } from '@prisma/client';

import { OrdersService } from './orders.service';

import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { AssignOrderDto } from './dto/assign-order.dto';
import { ChangeOrderStatusDto } from './dto/change-order-status.dto';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) {}

  // =========================
  // CREAR PEDIDO
  // =========================
  @Post()
  create(
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(
      createOrderDto,
    );
  }

  // =========================
  // LISTAR TODOS LOS PEDIDOS
  // =========================
  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  // =========================
  // PEDIDOS DE UN CONDUCTOR
  // =========================
  @Get('driver/:driverId')
  findByDriver(
    @Param('driverId') driverId: string,
  ) {
    return this.ordersService.findByDriver(
      driverId,
    );
  }

  // =========================
  // VER UN PEDIDO
  // =========================
  @Get(':id')
  findOne(
    @Param('id') id: string,
  ) {
    return this.ordersService.findOne(id);
  }

  // =========================
  // ACTUALIZAR PEDIDO
  // =========================
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.ordersService.update(
      id,
      updateOrderDto,
    );
  }

  // =========================
  // ELIMINAR PEDIDO
  // =========================
  @Delete(':id')
  remove(
    @Param('id') id: string,
  ) {
    return this.ordersService.remove(id);
  }

  // =========================
  // ASIGNAR CONDUCTOR Y VEHÍCULO
  // =========================
  @Patch(':id/assign')
  assignDriverAndVehicle(
    @Param('id') id: string,
    @Body() dto: AssignOrderDto,
  ) {
    return this.ordersService.assignDriverAndVehicle(
      id,
      dto.driverId,
      dto.vehicleId,
    );
  }

  // =========================
  // CAMBIAR ESTADO DEL PEDIDO
  // =========================
  @Patch(':id/status')
  changeStatus(
    @Param('id') id: string,
    @Body() dto: ChangeOrderStatusDto,
  ) {
    return this.ordersService.changeStatus(
      id,
      dto.estado as EstadoOrden,
      dto.comentario,
    );
  }
}