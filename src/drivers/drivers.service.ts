import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';

@Injectable()
export class DriversService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateDriverDto) {
    const existeDni =
      await this.prisma.driver.findUnique({
        where: {
          dni: dto.dni,
        },
      });

    if (existeDni) {
      throw new ConflictException(
        'El DNI ya existe',
      );
    }

    const existeLicencia =
      await this.prisma.driver.findUnique({
        where: {
          licencia: dto.licencia,
        },
      });

    if (existeLicencia) {
      throw new ConflictException(
        'La licencia ya existe',
      );
    }

    return this.prisma.driver.create({
      data: {
        empresaId: dto.empresaId,
        sucursalId: dto.sucursalId,

        nombres: dto.nombres,
        apellidos: dto.apellidos,
        dni: dto.dni,
        telefono: dto.telefono,

        licencia: dto.licencia,
        categoriaLicencia:
          dto.categoriaLicencia,

        fechaVencimientoLicencia:
          new Date(
            dto.fechaVencimientoLicencia,
          ),

        estado: dto.estado,
        activo: dto.activo,
      },

      include: {
        empresa: true,
        sucursal: true,
      },
    });
  }

  async findAll() {
    return this.prisma.driver.findMany({
      include: {
        empresa: true,
        sucursal: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const driver =
      await this.prisma.driver.findUnique({
        where: { id },

        include: {
          empresa: true,
          sucursal: true,
        },
      });

    if (!driver) {
      throw new NotFoundException(
        'Driver no encontrado',
      );
    }

    return driver;
  }

  async update(
    id: string,
    dto: UpdateDriverDto,
  ) {
    await this.findOne(id);

    return this.prisma.driver.update({
      where: { id },

      data: {
        ...dto,

        ...(dto.fechaVencimientoLicencia
          ? {
              fechaVencimientoLicencia:
                new Date(
                  dto.fechaVencimientoLicencia,
                ),
            }
          : {}),
      },

      include: {
        empresa: true,
        sucursal: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.driver.delete({
      where: { id },
    });
  }
}