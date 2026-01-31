import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Create User Request DTO.
 */
export class CreateUserDto {
    @ApiProperty({
        description: 'The name of the user',
        example: 'John Doe',
        minLength: 2,
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MinLength(2, { message: 'Name must be at least 2 characters long' })
    @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
    name: string;

    @ApiProperty({
        description: 'The email address of the user',
        example: 'john.doe@example.com',
        format: 'email',
    })
    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty()
    email: string;
}

/**
 * Update User Request DTO.
 */
export class UpdateUserDto {
    @ApiPropertyOptional({
        description: 'The name of the user',
        example: 'Jane Doe',
        minLength: 2,
        maxLength: 100,
    })
    @IsString()
    @IsOptional()
    @MinLength(2, { message: 'Name must be at least 2 characters long' })
    @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
    name?: string;

    @ApiPropertyOptional({
        description: 'The email address of the user',
        example: 'jane.doe@example.com',
        format: 'email',
    })
    @IsEmail({}, { message: 'Invalid email format' })
    @IsOptional()
    email?: string;
}

/**
 * User Response DTO - used for API responses.
 */
export class UserResponseDto {
    @ApiProperty({
        description: 'Unique identifier of the user',
        example: '123e4567-e89b-12d3-a456-426614174000',
        format: 'uuid',
    })
    id: string;

    @ApiProperty({
        description: 'The name of the user',
        example: 'John Doe',
    })
    name: string;

    @ApiProperty({
        description: 'The email address of the user',
        example: 'john.doe@example.com',
        format: 'email',
    })
    email: string;

    @ApiProperty({
        description: 'Timestamp when the user was created',
        example: '2024-01-15T10:30:00.000Z',
        format: 'date-time',
    })
    createdAt: string;

    @ApiProperty({
        description: 'Timestamp when the user was last updated',
        example: '2024-01-15T10:30:00.000Z',
        format: 'date-time',
    })
    updatedAt: string;
}

/**
 * API Response wrapper for single user.
 */
export class UserApiResponse {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ type: UserResponseDto })
    data: UserResponseDto;
}

/**
 * API Response wrapper for user list.
 */
export class UserListApiResponse {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ type: [UserResponseDto] })
    data: UserResponseDto[];
}
