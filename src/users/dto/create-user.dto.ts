import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    example: 'Maria',
  })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({
    example: 'Tuscano Perez',
  })
  @IsString()
  @MinLength(2)
  apellido: string;

  @ApiProperty({
    example: 'mari@shinhwa.pe',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: '123456',
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    example: '999888777',
    required: false,
  })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiProperty({
    example: 'cmsxps7ib0000f31g9k3bhahs',
    description: 'ID de la empresa',
  })
  @IsString()
  empresaId: string;

  @ApiProperty({
    example: null,
    required: false,
    nullable: true,
    description: 'ID de la sucursal',
  })
  @IsOptional()
  @IsString()
  sucursalId?: string;

  @ApiProperty({
    example: 'ID_DEL_CONDUCTOR',
    required: false,
    nullable: true,
    description:
      'ID del conductor que se vinculará al usuario',
  })
  @IsOptional()
  @IsString()
  driverId?: string;
}