import {
  ConflictException,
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
    // Verificar que la empresa exista
    const empresa =
      await this.prisma.empresa.findUnique({
        where: {
          id: dto.empresaId,
        },
      });

    if (!empresa) {
      throw new NotFoundException(
        'La empresa no existe',
      );
    }

    // Verificar que la sucursal exista
    if (dto.sucursalId) {
      const sucursal =
        await this.prisma.sucursal.findUnique({
          where: {
            id: dto.sucursalId,
          },
        });

      if (!sucursal) {
        throw new NotFoundException(
          'La sucursal no existe',
        );
      }
    }

    // Verificar placa
    const existePlaca =
      await this.prisma.vehicle.findUnique({
        where: {
          placa: dto.placa,
        },
      });

    if (existePlaca) {
      throw new ConflictException(
        'La placa ya existe',
      );
    }

    // Si viene conductor, verificarlo
    if (dto.conductorId) {
      const conductor =
        await this.prisma.driver.findUnique({
          where: {
            id: dto.conductorId,
          },
        });

      if (!conductor) {
        throw new NotFoundException(
          'El conductor no existe',
        );
      }

      // Un conductor solo puede tener un vehículo
      if (conductor.vehiculoId) {
        throw new ConflictException(
          'El conductor ya tiene un vehículo asignado',
        );
      }
    }

    // Crear vehículo sin conductorId,
    // porque la relación está almacenada
    // en Driver.vehiculoId.
    const vehicle =
      await this.prisma.vehicle.create({
        data: {
          empresaId: dto.empresaId,
          sucursalId:
            dto.sucursalId,

          placa: dto.placa,
          marca: dto.marca,
          modelo: dto.modelo,

          anio: dto.anio,
          color: dto.color,

          tipo: dto.tipo,

          capacidadKg:
            dto.capacidadKg,

          soat: dto.soat,
          revisionTecnica:
            dto.revisionTecnica,

          vencimientoSoat:
            dto.vencimientoSoat
              ? new Date(
                  dto.vencimientoSoat,
                )
              : undefined,

          vencimientoRevision:
            dto.vencimientoRevision
              ? new Date(
                  dto.vencimientoRevision,
                )
              : undefined,

          estado: dto.estado,
          activo: dto.activo,
        },
      });

    // Asociar vehículo al conductor
    if (dto.conductorId) {
      await this.prisma.driver.update({
        where: {
          id: dto.conductorId,
        },
        data: {
          vehiculoId:
            vehicle.id,
        },
      });
    }

    return this.prisma.vehicle.findUnique({
      where: {
        id: vehicle.id,
      },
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
    const vehicle =
      await this.prisma.vehicle.findUnique({
        where: {
          id,
        },

        include: {
          empresa: true,
          sucursal: true,
          conductor: true,
        },
      });

    if (!vehicle) {
      throw new NotFoundException(
        'Vehículo no encontrado',
      );
    }

    return vehicle;
  }

  async update(
    id: string,
    dto: UpdateVehicleDto,
  ) {
    const actual =
      await this.findOne(id);

    // Si quieren cambiar el conductor
    if (
      dto.conductorId !==
      undefined
    ) {
      // Si hay conductor nuevo
      if (dto.conductorId) {
        const nuevoConductor =
          await this.prisma.driver.findUnique({
            where: {
              id: dto.conductorId,
            },
          });

        if (!nuevoConductor) {
          throw new NotFoundException(
            'El conductor no existe',
          );
        }

        // Si el nuevo conductor ya tiene
        // otro vehículo
        if (
          nuevoConductor.vehiculoId &&
          nuevoConductor.vehiculoId !==
            id
        ) {
          throw new ConflictException(
            'El conductor ya tiene un vehículo asignado',
          );
        }
      }

      // Liberar conductor anterior
      if (actual.conductor) {
        await this.prisma.driver.update({
          where: {
            id: actual.conductor.id,
          },
          data: {
            vehiculoId: null,
          },
        });
      }

      // Asignar nuevo conductor
      if (dto.conductorId) {
        await this.prisma.driver.update({
          where: {
            id: dto.conductorId,
          },
          data: {
            vehiculoId: id,
          },
        });
      }
    }

    const data: any = {
      empresaId:
        dto.empresaId,

      sucursalId:
        dto.sucursalId,

      placa:
        dto.placa,

      marca:
        dto.marca,

      modelo:
        dto.modelo,

      anio:
        dto.anio,

      color:
        dto.color,

      tipo:
        dto.tipo,

      capacidadKg:
        dto.capacidadKg,

      soat:
        dto.soat,

      revisionTecnica:
        dto.revisionTecnica,

      estado:
        dto.estado,

      activo:
        dto.activo,
    };

    if (
      dto.vencimientoSoat !==
      undefined
    ) {
      data.vencimientoSoat =
        dto.vencimientoSoat
          ? new Date(
              dto.vencimientoSoat,
            )
          : null;
    }

    if (
      dto.vencimientoRevision !==
      undefined
    ) {
      data.vencimientoRevision =
        dto.vencimientoRevision
          ? new Date(
              dto.vencimientoRevision,
            )
          : null;
    }

    // No enviamos conductorId
    // directamente a Prisma Vehicle.
    delete data.conductorId;

    return this.prisma.vehicle.update({
      where: {
        id,
      },

      data,

      include: {
        empresa: true,
        sucursal: true,
        conductor: true,
      },
    });
  }

  async remove(id: string) {
    const vehicle =
      await this.findOne(id);

    // Primero liberar el conductor
    // para poder eliminar el vehículo.
    if (vehicle.conductor) {
      await this.prisma.driver.update({
        where: {
          id: vehicle.conductor.id,
        },
        data: {
          vehiculoId: null,
        },
      });
    }

    return this.prisma.vehicle.delete({
      where: {
        id,
      },
    });
  }
}