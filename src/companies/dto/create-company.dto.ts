import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({
    example: 'Delivery Pro SAC',
  })
  @IsString()
  nombre: string;

  @ApiProperty({
    example: '20601234567',
  })
  @IsString()
  @Length(11, 11)
  ruc: string;

  @ApiProperty({
    example: '987654321',
    required: false,
  })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiProperty({
    example: 'ventas@deliverypro.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    example: 'Av. Los Olivos 123',
    required: false,
  })
  @IsOptional()
  @IsString()
  direccion?: string;
}