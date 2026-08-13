import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({
    example: 'cms84u6k50000tqh40keodqbx',
    description: 'ID de la empresa',
  })
  @IsString()
  empresaId: string;

  @ApiProperty({
    example: 'Juan',
    description: 'Nombre del cliente',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre: string;

  @ApiProperty({
    example: 'Pérez',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  apellido?: string;

  @ApiProperty({
    example: '72894561',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  documento?: string;

  @ApiProperty({
    example: '987654321',
  })
  @IsString()
  @MaxLength(20)
  telefono: string;

  @ApiProperty({
    example: 'juan@email.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;
}