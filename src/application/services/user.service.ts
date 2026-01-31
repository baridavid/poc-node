import { Inject, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { User } from '@domain/entities/user.entity';
import { IUserRepository, USER_REPOSITORY } from '@domain/repositories/user.repository';
import { BusinessRuleViolationError, EntityNotFoundError } from '@domain/common/errors';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from '../dtos/user.dto';
import { UserMapper } from '../mappers/user.mapper';

/**
 * User Service - handles all user-related business logic.
 * This service acts as the use case layer in Clean Architecture.
 */
@Injectable()
export class UserService {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepository: IUserRepository,
    ) { }

    /**
     * Create a new user.
     */
    async create(dto: CreateUserDto): Promise<UserResponseDto> {
        // Check if email already exists
        const existingUser = await this.userRepository.findByEmail(dto.email);
        if (existingUser) {
            throw new BusinessRuleViolationError('A user with this email already exists');
        }

        // Create the user entity
        const user = User.create({
            id: uuidv4(),
            name: dto.name,
            email: dto.email,
        });

        // Persist the user
        await this.userRepository.save(user);

        // Return the DTO
        return UserMapper.toDto(user);
    }

    /**
     * Find a user by ID.
     */
    async findById(id: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findById(id);

        if (!user) {
            throw new EntityNotFoundError('User', id);
        }

        return UserMapper.toDto(user);
    }

    /**
     * Find all users.
     */
    async findAll(): Promise<UserResponseDto[]> {
        const users = await this.userRepository.findAll();
        return UserMapper.toDtoList(users);
    }

    /**
     * Update a user.
     */
    async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
        // Find the existing user
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new EntityNotFoundError('User', id);
        }

        // Check if email is being updated and if it's already taken
        if (dto.email && dto.email !== user.email.value) {
            const existingUser = await this.userRepository.findByEmail(dto.email);
            if (existingUser && existingUser.id !== id) {
                throw new BusinessRuleViolationError('A user with this email already exists');
            }
            user.updateEmail(dto.email);
        }

        // Update name if provided
        if (dto.name) {
            user.updateName(dto.name);
        }

        // Persist the changes
        await this.userRepository.save(user);

        return UserMapper.toDto(user);
    }

    /**
     * Delete a user.
     */
    async delete(id: string): Promise<void> {
        // Check if the user exists
        const exists = await this.userRepository.exists(id);
        if (!exists) {
            throw new EntityNotFoundError('User', id);
        }

        // Delete the user
        await this.userRepository.delete(id);
    }
}
