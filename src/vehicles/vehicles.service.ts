import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateVehicleDto) {
    return this.prisma.vehicle.create({
      data: dto,
      include: {
        empresa: true,
        sucursal: true,
        conductor: true,
      },
    });
  }

  async findAll() {
    return this.prisma.vehicle.findMany({
      include: {
        empresa: true,
        sucursal: true,
        conductor: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id },
      include: {
        empresa: true,
        sucursal: true,
        conductor: true,
      },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehículo no encontrado');
    }

    return vehicle;
  }

  async update(
    id: string,
    dto: UpdateVehicleDto,
  ) {
    await this.findOne(id);

    return this.prisma.vehicle.update({
      where: { id },
      data: dto,
      include: {
        empresa: true,
        sucursal: true,
        conductor: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.vehicle.delete({
      where: { id },
    });
  }
}