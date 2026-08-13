import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';

@Injectable()
export class BranchesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createBranchDto: CreateBranchDto) {
    return this.prisma.sucursal.create({
      data: {
        empresaId: createBranchDto.empresaId,
        nombre: createBranchDto.nombre,
        direccion: createBranchDto.direccion,
        telefono: createBranchDto.telefono,
      },
      include: {
        empresa: true,
      },
    });
  }

  async findAll() {
    return this.prisma.sucursal.findMany({
      include: {
        empresa: true,
        usuarios: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const sucursal = await this.prisma.sucursal.findUnique({
      where: { id },
      include: {
        empresa: true,
        usuarios: true,
      },
    });

    if (!sucursal) {
      throw new NotFoundException('Sucursal no encontrada');
    }

    return sucursal;
  }

  async update(id: string, updateBranchDto: UpdateBranchDto) {
    await this.findOne(id);

    return this.prisma.sucursal.update({
      where: { id },
      data: updateBranchDto,
      include: {
        empresa: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.sucursal.delete({
      where: { id },
    });
  }
}