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
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
    ApiBody,
} from '@nestjs/swagger';
import { UserService } from '@application/services/user.service';
import {
    CreateUserDto,
    UpdateUserDto,
    UserResponseDto,
    UserApiResponse,
    UserListApiResponse,
} from '@application/dtos/user.dto';

/**
 * User Controller - handles HTTP requests for user operations.
 */
@ApiTags('Users')
@Controller('api/users')
export class UserController {
    constructor(private readonly userService: UserService) { }

    /**
     * Create a new user.
     * POST /api/users
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({
        summary: 'Create a new user',
        description: 'Creates a new user with the provided name and email address.',
    })
    @ApiBody({ type: CreateUserDto })
    @ApiResponse({
        status: 201,
        description: 'User created successfully',
        type: UserApiResponse,
    })
    @ApiResponse({
        status: 400,
        description: 'Validation error - Invalid input data',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Email already exists',
    })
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
    @ApiOperation({
        summary: 'Get all users',
        description: 'Retrieves a list of all users in the system.',
    })
    @ApiResponse({
        status: 200,
        description: 'List of users retrieved successfully',
        type: UserListApiResponse,
    })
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
    @ApiOperation({
        summary: 'Get user by ID',
        description: 'Retrieves a specific user by their unique identifier.',
    })
    @ApiParam({
        name: 'id',
        description: 'Unique identifier of the user',
        type: 'string',
        format: 'uuid',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 200,
        description: 'User retrieved successfully',
        type: UserApiResponse,
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid UUID format',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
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
    @ApiOperation({
        summary: 'Update a user',
        description: 'Updates an existing user with the provided data.',
    })
    @ApiParam({
        name: 'id',
        description: 'Unique identifier of the user',
        type: 'string',
        format: 'uuid',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiBody({ type: UpdateUserDto })
    @ApiResponse({
        status: 200,
        description: 'User updated successfully',
        type: UserApiResponse,
    })
    @ApiResponse({
        status: 400,
        description: 'Validation error - Invalid input data',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    @ApiResponse({
        status: 409,
        description: 'Conflict - Email already exists',
    })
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
    @ApiOperation({
        summary: 'Delete a user',
        description: 'Permanently deletes a user from the system.',
    })
    @ApiParam({
        name: 'id',
        description: 'Unique identifier of the user',
        type: 'string',
        format: 'uuid',
        example: '123e4567-e89b-12d3-a456-426614174000',
    })
    @ApiResponse({
        status: 204,
        description: 'User deleted successfully',
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid UUID format',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found',
    })
    async delete(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
        await this.userService.delete(id);
    }
}
