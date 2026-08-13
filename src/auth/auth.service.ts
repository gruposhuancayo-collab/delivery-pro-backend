import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: {
        email,
      },
      include: {
        empresa: true,
        sucursal: true,

        driver: true,

        roles: {
          include: {
            rol: true,
          },
        },
      },
    });

    if (!usuario) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos',
      );
    }

    const passwordCorrecto = await bcrypt.compare(
      password,
      usuario.password,
    );

    if (!passwordCorrecto) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos',
      );
    }

    const driverId = usuario.driver?.id ?? null;

    const roles = usuario.roles.map(
      (usuarioRol) => usuarioRol.rol.nombre,
    );

    const payload = {
      sub: usuario.id,
      email: usuario.email,
      empresaId: usuario.empresaId,
      driverId,
      roles,
    };

    const access_token =
      await this.jwtService.signAsync(payload);

    return {
      access_token,

      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        empresaId: usuario.empresaId,
        sucursalId: usuario.sucursalId,

        driverId,

        roles,
      },
    };
  }
}