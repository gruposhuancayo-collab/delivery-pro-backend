import { ApiProperty } from '@nestjs/swagger';

import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { EstadoDriver } from '@prisma/client';

export class CreateDriverDto {
  @ApiProperty()
  @IsString()
  empresaId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  sucursalId?: string;

  @ApiProperty()
  @IsString()
  nombres: string;

  @ApiProperty()
  @IsString()
  apellidos: string;

  @ApiProperty()
  @IsString()
  dni: string;

  @ApiProperty()
  @IsString()
  telefono: string;

  @ApiProperty()
  @IsString()
  licencia: string;

  @ApiProperty()
  @IsString()
  categoriaLicencia: string;

  @ApiProperty({
    example: '2028-12-31',
  })
  @IsDateString()
  fechaVencimientoLicencia: string;

  @ApiProperty({
    enum: EstadoDriver,
    required: false,
  })
  @IsOptional()
  @IsEnum(EstadoDriver)
  estado?: EstadoDriver;

  @ApiProperty({
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @ApiProperty({
    required: false,
    nullable: true,
    description:
      'ID del usuario vinculado al conductor',
  })
  @IsOptional()
  @IsString()
  usuarioId?: string;
}