import { User } from '@domain/entities/user.entity';
import { UserResponseDto } from '../dtos/user.dto';

/**
 * Mapper to convert between User entity and DTOs.
 */
export class UserMapper {
    static toDto(user: User): UserResponseDto {
        const obj = user.toObject();
        return {
            id: obj.id,
            name: obj.name,
            email: obj.email,
            createdAt: obj.createdAt.toISOString(),
            updatedAt: obj.updatedAt.toISOString(),
        };
    }

    static toDtoList(users: User[]): UserResponseDto[] {
        return users.map((user) => this.toDto(user));
    }
}
