import { Injectable } from '@nestjs/common';
import { User, UserProps } from '@domain/entities/user.entity';
import { Email } from '@domain/value-objects/email';
import { IUserRepository } from '@domain/repositories/user.repository';

interface StoredUser {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    updatedAt: string;
}

/**
 * In-Memory User Repository Implementation.
 * This is a simple implementation for demonstration purposes.
 * In production, replace with a real database implementation.
 */
@Injectable()
export class InMemoryUserRepository implements IUserRepository {
    private users: Map<string, StoredUser> = new Map();

    async findById(id: string): Promise<User | null> {
        const stored = this.users.get(id);
        if (!stored) {
            return null;
        }
        return this.toDomain(stored);
    }

    async findByEmail(email: string): Promise<User | null> {
        const normalizedEmail = email.toLowerCase().trim();
        for (const stored of this.users.values()) {
            if (stored.email === normalizedEmail) {
                return this.toDomain(stored);
            }
        }
        return null;
    }

    async findAll(): Promise<User[]> {
        const users: User[] = [];
        for (const stored of this.users.values()) {
            users.push(this.toDomain(stored));
        }
        return users;
    }

    async save(user: User): Promise<void> {
        const obj = user.toObject();
        const stored: StoredUser = {
            id: obj.id,
            name: obj.name,
            email: obj.email,
            createdAt: obj.createdAt.toISOString(),
            updatedAt: obj.updatedAt.toISOString(),
        };
        this.users.set(user.id, stored);
    }

    async delete(id: string): Promise<void> {
        this.users.delete(id);
    }

    async exists(id: string): Promise<boolean> {
        return this.users.has(id);
    }

    private toDomain(stored: StoredUser): User {
        const props: UserProps = {
            id: stored.id,
            name: stored.name,
            email: Email.create(stored.email),
            createdAt: new Date(stored.createdAt),
            updatedAt: new Date(stored.updatedAt),
        };
        return User.reconstitute(props);
    }

    // Helper method for testing
    clear(): void {
        this.users.clear();
    }
}
