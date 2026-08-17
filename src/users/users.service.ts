import {
  Injectable,
  NotFoundException,
  ConflictException,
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

    const usuario =
      await this.prisma.usuario.create({
        data: {
          nombre: createUserDto.nombre,
          apellido: createUserDto.apellido,
          email: createUserDto.email,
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

    const {
      password: _,
      ...resultado
    } = usuario;

    return resultado;
  }

  async findAll() {
    const usuarios =
      await this.prisma.usuario.findMany({
        include: {
          empresa: true,
          sucursal: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

    return usuarios.map(
      ({ password, ...usuario }) =>
        usuario,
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