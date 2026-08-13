import { IsString } from 'class-validator';

export class CreateTrackingDto {
  @IsString()
  orderId: string;

  @IsString()
  driverId: string;
}