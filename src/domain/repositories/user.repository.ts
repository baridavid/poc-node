import { User } from '../entities/user.entity';

/**
 * User Repository Interface.
 * Defines the contract for user persistence operations.
 * This interface is part of the domain layer but implemented in infrastructure.
 */
export interface IUserRepository {
    /**
     * Find a user by their unique identifier.
     */
    findById(id: string): Promise<User | null>;

    /**
     * Find a user by their email address.
     */
    findByEmail(email: string): Promise<User | null>;

    /**
     * Get all users.
     */
    findAll(): Promise<User[]>;

    /**
     * Save a new user or update an existing one.
     */
    save(user: User): Promise<void>;

    /**
     * Delete a user by their identifier.
     */
    delete(id: string): Promise<void>;

    /**
     * Check if a user exists by their identifier.
     */
    exists(id: string): Promise<boolean>;
}

export const USER_REPOSITORY = Symbol('IUserRepository');
