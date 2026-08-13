import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateBranchDto {
  @ApiProperty({
    example: 'cms84u6k50000tqh40keodqbx',
    description: 'ID de la empresa',
  })
  @IsString()
  @IsNotEmpty()
  empresaId: string;

  @ApiProperty({
    example: 'Sucursal San Isidro',
  })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({
    example: 'Av. Javier Prado 123',
  })
  @IsString()
  @IsNotEmpty()
  direccion: string;

  @ApiProperty({
    example: '014567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  telefono?: string;
}