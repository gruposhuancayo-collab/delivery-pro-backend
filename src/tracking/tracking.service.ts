import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateTrackingDto } from './dto/create-tracking.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class TrackingService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(createTrackingDto: CreateTrackingDto) {
    const order = await this.prisma.order.findUnique({
      where: {
        id: createTrackingDto.orderId,
      },
    });

    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }

    return this.prisma.orderTracking.create({
      data: {
        orderId: createTrackingDto.orderId,
        driverId: createTrackingDto.driverId,
      },
      include: {
        order: true,
        driver: true,
      },
    });
  }

  async updateLocation(
    trackingId: string,
    dto: UpdateLocationDto,
  ) {
    const tracking =
      await this.prisma.orderTracking.findUnique({
        where: {
          id: trackingId,
        },
      });

    if (!tracking) {
      throw new NotFoundException(
        'Tracking no encontrado',
      );
    }
 if (tracking.estado === 'FINALIZADO') {
  throw new BadRequestException(
    'El tracking ya fue finalizado',
  );
}
    return this.prisma.trackingLocation.create({
      data: {
        trackingId,
        latitud: dto.latitud,
        longitud: dto.longitud,
        velocidad: dto.velocidad,
        precision: dto.precision,
      },
    });
  }

  async getTracking(orderId: string) {
    return this.prisma.orderTracking.findUnique({
      where: {
        orderId,
      },
      include: {
        order: true,
        driver: true,
        locations: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
        },
      },
    });
  }
}