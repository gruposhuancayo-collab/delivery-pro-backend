import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Crear usuario',
  })
  create(
    @Body() dto: CreateUserDto,
  ) {
    return this.usersService.create(
      dto,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Listar usuarios',
  })
  findAll() {
    return this.usersService.findAll();
  }

  @Put(':id/password')
  @ApiOperation({
    summary:
      'Cambiar contraseña de usuario',
  })
  changePassword(
    @Param('id') id: string,
    @Body()
    body: {
      password: string;
    },
  ) {
    return this.usersService.changePassword(
      id,
      body.password,
    );
  }
}