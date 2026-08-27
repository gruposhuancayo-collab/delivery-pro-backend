import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
  ) {}

  async create(
    createUserDto: CreateUserDto,
  ) {
    const empresa =
      await this.prisma.empresa.findUnique({
        where: {
          id: createUserDto.empresaId,
        },
      });

    if (!empresa) {
      throw new NotFoundException(
        'La empresa no existe',
      );
    }

    const existe =
      await this.prisma.usuario.findUnique({
        where: {
          email: createUserDto.email,
        },
      });

    if (existe) {
      throw new ConflictException(
        'El correo ya está registrado',
      );
    }

    const password =
      await bcrypt.hash(
        createUserDto.password,
        10,
      );

    // Verificar conductor antes de crear el usuario
    if (createUserDto.driverId) {
      const driver =
        await this.prisma.driver.findUnique({
          where: {
            id: createUserDto.driverId,
          },
        });

      if (!driver) {
        throw new NotFoundException(
          'El conductor no existe',
        );
      }

      if (
        driver.empresaId !==
        createUserDto.empresaId
      ) {
        throw new BadRequestException(
          'El conductor no pertenece a esta empresa',
        );
      }

      if (driver.usuarioId) {
        throw new ConflictException(
          'El conductor ya tiene un usuario vinculado',
        );
      }
    }

    const resultado =
      await this.prisma.$transaction(
        async (tx) => {
          const usuario =
            await tx.usuario.create({
              data: {
                nombre:
                  createUserDto.nombre,

                apellido:
                  createUserDto.apellido,

                email:
                  createUserDto.email,

                password,

                telefono:
                  createUserDto.telefono,

                empresaId:
                  createUserDto.empresaId,

                sucursalId:
                  createUserDto.sucursalId,
              },

              include: {
                empresa: true,
                sucursal: true,
              },
            });

          // Vincular usuario con conductor
          if (
            createUserDto.driverId
          ) {
            await tx.driver.update({
              where: {
                id:
                  createUserDto.driverId,
              },

              data: {
                usuarioId:
                  usuario.id,
              },
            });
          }

          return usuario;
        },
      );

    const {
      password: _password,
      ...usuarioSinPassword
    } = resultado;

    return usuarioSinPassword;
  }

  async findAll() {
    const usuarios =
      await this.prisma.usuario.findMany({
        include: {
          empresa: true,
          sucursal: true,
          driver: true,
        },

        orderBy: {
          createdAt: 'desc',
        },
      });

    return usuarios.map(
      ({
        password,
        ...usuario
      }) => usuario,
    );
  }

  async findOne(id: string) {
    const usuario =
      await this.prisma.usuario.findUnique({
        where: {
          id,
        },

        include: {
          empresa: true,
          sucursal: true,
          driver: true,
        },
      });

    if (!usuario) {
      throw new NotFoundException(
        'Usuario no encontrado',
      );
    }

    const {
      password,
      ...resultado
    } = usuario;

    return resultado;
  }

  async changePassword(
    id: string,
    nuevaPassword: string,
  ) {
    const usuario =
      await this.prisma.usuario.findUnique({
        where: {
          id,
        },
      });

    if (!usuario) {
      throw new NotFoundException(
        'Usuario no encontrado',
      );
    }

    const password =
      await bcrypt.hash(
        nuevaPassword,
        10,
      );

    await this.prisma.usuario.update({
      where: {
        id,
      },

      data: {
        password,
      },
    });

    return {
      message:
        'Contraseña actualizada correctamente',
    };
  }
}