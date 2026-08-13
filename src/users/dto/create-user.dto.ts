import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    example: 'Carlos',
  })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({
    example: 'Ramirez',
  })
  @IsString()
  @MinLength(2)
  apellido: string;

  @ApiProperty({
    example: 'admin@shinhwa.pe',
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
    example: 'cms84u6k50000tqh40keodqbx',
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
}