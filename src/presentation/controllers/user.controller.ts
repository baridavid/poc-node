import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    ParseUUIDPipe,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { UserService } from '@application/services/user.service';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from '@application/dtos/user.dto';

/**
 * User Controller - handles HTTP requests for user operations.
 */
@Controller('api/users')
export class UserController {
    constructor(private readonly userService: UserService) { }

    /**
     * Create a new user.
     * POST /api/users
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() dto: CreateUserDto): Promise<{ success: boolean; data: UserResponseDto }> {
        const user = await this.userService.create(dto);
        return {
            success: true,
            data: user,
        };
    }

    /**
     * Get all users.
     * GET /api/users
     */
    @Get()
    async findAll(): Promise<{ success: boolean; data: UserResponseDto[] }> {
        const users = await this.userService.findAll();
        return {
            success: true,
            data: users,
        };
    }

    /**
     * Get a user by ID.
     * GET /api/users/:id
     */
    @Get(':id')
    async findById(
        @Param('id', new ParseUUIDPipe()) id: string,
    ): Promise<{ success: boolean; data: UserResponseDto }> {
        const user = await this.userService.findById(id);
        return {
            success: true,
            data: user,
        };
    }

    /**
     * Update a user.
     * PUT /api/users/:id
     */
    @Put(':id')
    async update(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() dto: UpdateUserDto,
    ): Promise<{ success: boolean; data: UserResponseDto }> {
        const user = await this.userService.update(id, dto);
        return {
            success: true,
            data: user,
        };
    }

    /**
     * Delete a user.
     * DELETE /api/users/:id
     */
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async delete(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
        await this.userService.delete(id);
    }
}
