import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { EstadoOrden } from '@prisma/client';

import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}
async findByDriver(driverId: string) {
  return this.prisma.order.findMany({
    where: {
      driverId,
    },
    include: {
      empresa: true,
      sucursal: true,
      cliente: true,
      driver: true,
      vehicle: true,
      history: {
        include: {
          usuario: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

 async create(createOrderDto: CreateOrderDto) {
  return this.prisma.$transaction(async (tx) => {

    // Buscar el último pedido creado
    const ultimoPedido = await tx.order.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Generar código automático
    const codigo = ultimoPedido
      ? `PED-${String(
          Number(
            ultimoPedido.codigo.replace('PED-', ''),
          ) + 1,
        ).padStart(6, '0')}`
      : 'PED-000001';

    // Crear pedido
    const order = await tx.order.create({
      data: {
        ...createOrderDto,
        codigo,

        // Temporalmente usamos la empresa enviada
        // Luego la sacaremos del JWT
        empresaId:
          createOrderDto.empresaId!,
      },
    });

      await tx.orderHistory.create({
        data: {
          orderId: order.id,
          estadoNuevo: EstadoOrden.PENDIENTE,
          comentario: 'Pedido creado',
        },
      });

      return tx.order.findUnique({
        where: {
          id: order.id,
        },
        include: {
          empresa: true,
          sucursal: true,
          cliente: true,
          driver: true,
          vehicle: true,
          history: {
            include: {
              usuario: true,
            },
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });
    });
  }

  async findAll() {
    return this.prisma.order.findMany({
      include: {
        empresa: true,
        sucursal: true,
        cliente: true,
        driver: true,
        vehicle: true,
        history: {
          include: {
            usuario: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: {
        id,
      },
      include: {
        empresa: true,
        sucursal: true,
        cliente: true,
        driver: true,
        vehicle: true,
        history: {
          include: {
            usuario: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }

    return order;
  }

  async update(
    id: string,
    updateOrderDto: UpdateOrderDto,
  ) {
    await this.findOne(id);

    return this.prisma.order.update({
      where: {
        id,
      },
      data: updateOrderDto,
      include: {
        empresa: true,
        sucursal: true,
        cliente: true,
        driver: true,
        vehicle: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.order.delete({
      where: {
        id,
      },
    });
  }

async assignDriverAndVehicle(
  orderId: string,
  driverId: string,
  vehicleId: string,
  usuarioId?: string,
) {
  return this.prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }

    if (order.estado === EstadoOrden.ASIGNADO) {
      throw new BadRequestException(
        'El pedido ya está asignado',
      );
    }

    if (order.estado === EstadoOrden.ENTREGADO) {
      throw new BadRequestException(
        'El pedido ya fue entregado',
      );
    }

    if (order.estado === EstadoOrden.CANCELADO) {
      throw new BadRequestException(
        'El pedido fue cancelado',
      );
    }

    const driver = await tx.driver.findUnique({
      where: { id: driverId },
    });

    if (!driver) {
      throw new NotFoundException(
        'Conductor no encontrado',
      );
    }

    if (driver.estado !== 'DISPONIBLE') {
      throw new BadRequestException(
        'El conductor no está disponible',
      );
    }

    const vehicle = await tx.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      throw new NotFoundException(
        'Vehículo no encontrado',
      );
    }

    if (vehicle.estado !== 'DISPONIBLE') {
      throw new BadRequestException(
        'El vehículo no está disponible',
      );
    }

    await tx.driver.update({
      where: { id: driverId },
      data: {
        estado: 'OCUPADO',
      },
    });

    await tx.vehicle.update({
      where: { id: vehicleId },
      data: {
        estado: 'EN_RUTA',
      },
    });

    await tx.order.update({
      where: { id: orderId },
      data: {
        driverId,
        vehicleId,
        estado: EstadoOrden.ASIGNADO,
      },
    });

    await tx.orderHistory.create({
      data: {
        orderId,
        usuarioId,
        estadoAnterior: order.estado,
        estadoNuevo: EstadoOrden.ASIGNADO,
        comentario: 'Conductor y vehículo asignados',
      },
    });

 await tx.orderTracking.create({
  data: {
    orderId,
    driverId,
  },
});

    return await tx.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        empresa: true,
        sucursal: true,
        cliente: true,
        driver: true,
        vehicle: true,
        history: {
          include: {
            usuario: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  });
}
async changeStatus(
  orderId: string,
  estado: EstadoOrden,
  comentario?: string,
  usuarioId?: string,
) {
  return this.prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }

    if (order.estado === EstadoOrden.CANCELADO) {
      throw new BadRequestException(
        'El pedido está cancelado',
      );
    }

    if (order.estado === EstadoOrden.ENTREGADO) {
      throw new BadRequestException(
        'El pedido ya fue entregado',
      );
    }

    if (order.estado === estado) {
      throw new BadRequestException(
        'El pedido ya tiene ese estado',
      );
    }

    await tx.order.update({
      where: { id: orderId },
      data: {
        estado,
        fechaEntrega:
          estado === EstadoOrden.ENTREGADO
            ? new Date()
            : order.fechaEntrega,
      },
    });

    await tx.orderHistory.create({
      data: {
        orderId,
        usuarioId,
        estadoAnterior: order.estado,
        estadoNuevo: estado,
        comentario,
      },
    });

    if (
      estado === EstadoOrden.ENTREGADO ||
      estado === EstadoOrden.CANCELADO
    ) {
      if (order.driverId) {
        await tx.driver.update({
          where: { id: order.driverId },
          data: {
            estado: 'DISPONIBLE',
          },
        });
      }
 await tx.orderTracking.updateMany({
  where: {
    orderId,
  },
  data: {
    estado: 'FINALIZADO',
    finishedAt: new Date(),
  },
});

      if (order.vehicleId) {
        await tx.vehicle.update({
          where: { id: order.vehicleId },
          data: {
            estado: 'DISPONIBLE',
          },
        });
      }
    }

    return tx.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        empresa: true,
        sucursal: true,
        cliente: true,
        driver: true,
        vehicle: true,
        history: {
          include: {
            usuario: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  });
}
}
