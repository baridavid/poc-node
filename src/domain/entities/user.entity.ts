import { Entity } from '../common/entity';
import { Email } from '../value-objects/email';
import { ValidationError } from '../common/errors';

export interface UserProps {
    id: string;
    name: string;
    email: Email;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateUserProps {
    id: string;
    name: string;
    email: string;
}

/**
 * User Entity - core domain entity representing a user.
 */
export class User extends Entity<string> {
    private _name: string;
    private _email: Email;
    private _createdAt: Date;
    private _updatedAt: Date;

    private constructor(props: UserProps) {
        super(props.id);
        this._name = props.name;
        this._email = props.email;
        this._createdAt = props.createdAt;
        this._updatedAt = props.updatedAt;
    }

    get name(): string {
        return this._name;
    }

    get email(): Email {
        return this._email;
    }

    get createdAt(): Date {
        return this._createdAt;
    }

    get updatedAt(): Date {
        return this._updatedAt;
    }

    /**
     * Factory method to create a new User entity.
     */
    static create(props: CreateUserProps): User {
        const errors: string[] = [];

        if (!props.name || props.name.trim().length < 2) {
            errors.push('Name must be at least 2 characters long');
        }

        if (props.name && props.name.length > 100) {
            errors.push('Name cannot exceed 100 characters');
        }

        if (errors.length > 0) {
            throw new ValidationError(errors);
        }

        const email = Email.create(props.email);
        const now = new Date();

        return new User({
            id: props.id,
            name: props.name.trim(),
            email,
            createdAt: now,
            updatedAt: now,
        });
    }

    /**
     * Reconstitute a User entity from persistence.
     */
    static reconstitute(props: UserProps): User {
        return new User(props);
    }

    /**
     * Update user's name.
     */
    updateName(name: string): void {
        if (!name || name.trim().length < 2) {
            throw new ValidationError(['Name must be at least 2 characters long']);
        }

        if (name.length > 100) {
            throw new ValidationError(['Name cannot exceed 100 characters']);
        }

        this._name = name.trim();
        this._updatedAt = new Date();
    }

    /**
     * Update user's email.
     */
    updateEmail(email: string): void {
        this._email = Email.create(email);
        this._updatedAt = new Date();
    }

    /**
     * Convert entity to a plain object for serialization.
     */
    toObject(): Omit<UserProps, 'email'> & { email: string } {
        return {
            id: this._id,
            name: this._name,
            email: this._email.value,
            createdAt: this._createdAt,
            updatedAt: this._updatedAt,
        };
    }
}
