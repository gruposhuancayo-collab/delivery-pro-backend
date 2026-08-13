import {
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class UpdateLocationDto {
  @IsLatitude()
  latitud: number;

  @IsLongitude()
  longitud: number;

  @IsOptional()
  @IsNumber()
  velocidad?: number;

  @IsOptional()
  @IsNumber()
  precision?: number;
}