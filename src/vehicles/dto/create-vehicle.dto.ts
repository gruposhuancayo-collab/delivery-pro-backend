import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import {
  EstadoVehiculo,
  TipoVehiculo,
} from '@prisma/client';

export class CreateVehicleDto {
  @IsString()
  empresaId: string;

  @IsOptional()
  @IsString()
  sucursalId?: string;

  @IsOptional()
  @IsString()
  conductorId?: string;

  @IsString()
  placa: string;

  @IsString()
  marca: string;

  @IsString()
  modelo: string;

  @IsOptional()
  @IsNumber()
  anio?: number;

  @IsOptional()
  @IsString()
  color?: string;

  @IsEnum(TipoVehiculo)
  tipo: TipoVehiculo;

  @IsOptional()
  @IsNumber()
  capacidadKg?: number;

  @IsOptional()
  @IsString()
  soat?: string;

  @IsOptional()
  @IsString()
  revisionTecnica?: string;

  @IsOptional()
  @IsDateString()
  vencimientoSoat?: Date;

  @IsOptional()
  @IsDateString()
  vencimientoRevision?: Date;

  @IsOptional()
  @IsEnum(EstadoVehiculo)
  estado?: EstadoVehiculo;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}