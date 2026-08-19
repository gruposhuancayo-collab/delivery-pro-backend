import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  MinLength,
} from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'NuevaClave123!',
    description: 'Nueva contraseña del usuario',
  })
  @IsString()
  @MinLength(6)
  password: string;
}