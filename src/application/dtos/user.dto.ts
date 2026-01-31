import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Create User Request DTO.
 */
export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(2, { message: 'Name must be at least 2 characters long' })
    @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
    name: string;

    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty()
    email: string;
}

/**
 * Update User Request DTO.
 */
export class UpdateUserDto {
    @IsString()
    @IsOptional()
    @MinLength(2, { message: 'Name must be at least 2 characters long' })
    @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
    name?: string;

    @IsEmail({}, { message: 'Invalid email format' })
    @IsOptional()
    email?: string;
}

/**
 * User Response DTO - used for API responses.
 */
export class UserResponseDto {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    updatedAt: string;
}
