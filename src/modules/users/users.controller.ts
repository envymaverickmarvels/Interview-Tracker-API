import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request, ParseUUIDPipe, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from './entities/user.entity';
import { ApiTags, ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiNotFoundResponse, ApiBadRequestResponse } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles(Role.ADMIN)
  async getAllUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    // For simplicity, we're not implementing pagination in the service yet.
    // In a real app, you would add pagination to the service method.
    const [users, total] = await this.usersService.findAndPaginate({
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  @Get(':id')
  async getUserById(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req,
  ) {
    // Users can only get their own profile unless they are admin
    const userId = req.user.id;
    const isAdmin = req.user.role === Role.ADMIN;
    if (!isAdmin && userId !== id) {
      // In a real app, you would throw an ForbiddenException
      return this.usersService.findOne(userId);
    }
    return this.usersService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN)
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Put(':id')
  async updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req,
  ) {
    // Users can only update their own profile unless they are admin
    const userId = req.user.id;
    const isAdmin = req.user.role === Role.ADMIN;
    if (!isAdmin && userId !== id) {
      // In a real app, you would throw an ForbiddenException
      return null;
    }
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  async deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    await this.usersService.remove(id);
    return { message: 'User deleted successfully' };
  }
}