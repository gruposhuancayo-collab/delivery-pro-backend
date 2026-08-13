import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { TrackingService } from './tracking.service';

import { CreateTrackingDto } from './dto/create-tracking.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Controller('tracking')
export class TrackingController {
  constructor(
    private readonly trackingService: TrackingService,
  ) {}

  @Post()
  create(
    @Body() dto: CreateTrackingDto,
  ) {
    return this.trackingService.create(dto);
  }

  @Patch(':trackingId/location')
  updateLocation(
    @Param('trackingId') trackingId: string,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.trackingService.updateLocation(
      trackingId,
      dto,
    );
  }

  @Get('order/:orderId')
  getTracking(
    @Param('orderId') orderId: string,
  ) {
    return this.trackingService.getTracking(
      orderId,
    );
  }
}