import { Injectable } from '@nestjs/common';

import {
  EstadoDriver,
  EstadoOrden,
  EstadoVehiculo,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async getDashboard() {
    const hoy = new Date();

    const inicioDia = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      hoy.getDate(),
      0,
      0,
      0,
    );

    const finDia = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      hoy.getDate(),
      23,
      59,
      59,
    );

    const inicioMes = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      1,
    );

    const [
      totalPedidos,
      pendientes,
      asignados,
      enCamino,
      entregados,
      cancelados,

      conductoresDisponibles,
      conductoresOcupados,

      vehiculosDisponibles,
      vehiculosEnRuta,

      pedidosHoy,
      pedidosMes,

      ingresosHoy,
      ingresosMes,

      ultimosPedidos,
    ] = await Promise.all([
      this.prisma.order.count(),

      this.prisma.order.count({
        where: {
          estado: EstadoOrden.PENDIENTE,
        },
      }),

      this.prisma.order.count({
        where: {
          estado: EstadoOrden.ASIGNADO,
        },
      }),

      this.prisma.order.count({
        where: {
          estado: EstadoOrden.EN_CAMINO,
        },
      }),

      this.prisma.order.count({
        where: {
          estado: EstadoOrden.ENTREGADO,
        },
      }),

      this.prisma.order.count({
        where: {
          estado: EstadoOrden.CANCELADO,
        },
      }),

      this.prisma.driver.count({
        where: {
          estado: EstadoDriver.DISPONIBLE,
        },
      }),

      this.prisma.driver.count({
        where: {
          estado: EstadoDriver.OCUPADO,
        },
      }),

      this.prisma.vehicle.count({
        where: {
          estado: EstadoVehiculo.DISPONIBLE,
        },
      }),

      this.prisma.vehicle.count({
        where: {
          estado: EstadoVehiculo.EN_RUTA,
        },
      }),

      this.prisma.order.count({
        where: {
          createdAt: {
            gte: inicioDia,
            lte: finDia,
          },
        },
      }),

      this.prisma.order.count({
        where: {
          createdAt: {
            gte: inicioMes,
          },
        },
      }),

      this.prisma.order.aggregate({
        _sum: {
          monto: true,
        },
        where: {
          estado: EstadoOrden.ENTREGADO,
          createdAt: {
            gte: inicioDia,
            lte: finDia,
          },
        },
      }),

      this.prisma.order.aggregate({
        _sum: {
          monto: true,
        },
        where: {
          estado: EstadoOrden.ENTREGADO,
          createdAt: {
            gte: inicioMes,
          },
        },
      }),

      this.prisma.order.findMany({
        take: 10,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          cliente: true,
          driver: true,
          vehicle: true,
        },
      }),
    ]);

    return {
      pedidos: {
        total: totalPedidos,
        hoy: pedidosHoy,
        mes: pedidosMes,
        pendientes,
        asignados,
        enCamino,
        entregados,
        cancelados,
      },

      conductores: {
        disponibles: conductoresDisponibles,
        ocupados: conductoresOcupados,
      },

      vehiculos: {
        disponibles: vehiculosDisponibles,
        enRuta: vehiculosEnRuta,
      },

      ingresos: {
        hoy: ingresosHoy._sum.monto ?? 0,
        mes: ingresosMes._sum.monto ?? 0,
      },

      ultimosPedidos,
    };
  }
}