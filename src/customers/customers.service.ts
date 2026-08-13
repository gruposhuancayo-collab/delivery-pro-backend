import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCustomerDto) {
    return this.prisma.cliente.create({
      data: {
        empresaId: dto.empresaId,
        nombre: dto.nombre,
        apellido: dto.apellido,
        documento: dto.documento,
        telefono: dto.telefono,
        email: dto.email,
      },
      include: {
        empresa: true,
        direcciones: true,
      },
    });
  }

  async findAll() {
    return this.prisma.cliente.findMany({
      include: {
        empresa: true,
        direcciones: true,
      },
      orderBy: {
        nombre: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const cliente = await this.prisma.cliente.findUnique({
      where: { id },
      include: {
        empresa: true,
        direcciones: true,
      },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return cliente;
  }

  async update(id: string, dto: UpdateCustomerDto) {
    await this.findOne(id);

    return this.prisma.cliente.update({
      where: { id },
      data: dto,
      include: {
        empresa: true,
        direcciones: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.cliente.delete({
      where: { id },
    });
  }
}