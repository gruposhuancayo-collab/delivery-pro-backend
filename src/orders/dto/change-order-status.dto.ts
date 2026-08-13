import { IsEnum, IsOptional, IsString } from 'class-validator';
import { EstadoOrden } from '@prisma/client';

export class ChangeOrderStatusDto {
  @IsEnum(EstadoOrden)
  estado: EstadoOrden;

  @IsOptional()
  @IsString()
  comentario?: string;

  @IsOptional()
  @IsString()
  usuario?: string;
}