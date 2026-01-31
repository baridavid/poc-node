import { User } from '../../../../src/domain/entities/user.entity';
import { ValidationError } from '../../../../src/domain/common/errors';

describe('User Entity', () => {
    describe('create', () => {
        it('should create a valid user', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            expect(user.id).toBe('123e4567-e89b-12d3-a456-426614174000');
            expect(user.name).toBe('John Doe');
            expect(user.email.value).toBe('john@example.com');
            expect(user.createdAt).toBeInstanceOf(Date);
            expect(user.updatedAt).toBeInstanceOf(Date);
        });

        it('should trim the name', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: '  John Doe  ',
                email: 'john@example.com',
            });

            expect(user.name).toBe('John Doe');
        });

        it('should throw ValidationError when name is too short', () => {
            expect(() =>
                User.create({
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    name: 'J',
                    email: 'john@example.com',
                }),
            ).toThrow(ValidationError);
        });

        it('should throw ValidationError when name is empty', () => {
            expect(() =>
                User.create({
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    name: '',
                    email: 'john@example.com',
                }),
            ).toThrow(ValidationError);
        });

        it('should throw ValidationError when name is too long', () => {
            const longName = 'a'.repeat(101);
            expect(() =>
                User.create({
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    name: longName,
                    email: 'john@example.com',
                }),
            ).toThrow(ValidationError);
        });

        it('should throw ValidationError when email is invalid', () => {
            expect(() =>
                User.create({
                    id: '123e4567-e89b-12d3-a456-426614174000',
                    name: 'John Doe',
                    email: 'invalid-email',
                }),
            ).toThrow(ValidationError);
        });
    });

    describe('updateName', () => {
        it('should update the name', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            const originalUpdatedAt = user.updatedAt;

            // Wait a bit to ensure updatedAt changes
            jest.useFakeTimers();
            jest.advanceTimersByTime(1000);

            user.updateName('Jane Doe');

            expect(user.name).toBe('Jane Doe');
            expect(user.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());

            jest.useRealTimers();
        });

        it('should throw ValidationError when name is too short', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            expect(() => user.updateName('J')).toThrow(ValidationError);
        });

        it('should throw ValidationError when name is too long', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            const longName = 'a'.repeat(101);
            expect(() => user.updateName(longName)).toThrow(ValidationError);
        });
    });

    describe('updateEmail', () => {
        it('should update the email', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            user.updateEmail('jane@example.com');

            expect(user.email.value).toBe('jane@example.com');
        });

        it('should throw ValidationError when email is invalid', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            expect(() => user.updateEmail('invalid')).toThrow(ValidationError);
        });
    });

    describe('toObject', () => {
        it('should return a plain object representation', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            const obj = user.toObject();

            expect(obj).toEqual({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
                createdAt: expect.any(Date),
                updatedAt: expect.any(Date),
            });
        });
    });

    describe('equals', () => {
        it('should return true for same id', () => {
            const user1 = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            const user2 = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'Jane Doe',
                email: 'jane@example.com',
            });

            expect(user1.equals(user2)).toBe(true);
        });

        it('should return false for different id', () => {
            const user1 = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            const user2 = User.create({
                id: '123e4567-e89b-12d3-a456-426614174001',
                name: 'John Doe',
                email: 'john2@example.com',
            });

            expect(user1.equals(user2)).toBe(false);
        });

        it('should return false for null or undefined', () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });

            expect(user.equals(null as any)).toBe(false);
            expect(user.equals(undefined)).toBe(false);
        });
    });

    describe('reconstitute', () => {
        it('should reconstitute a user from stored data', () => {
            const email = require('../../../../src/domain/value-objects/email').Email.create(
                'john@example.com',
            );
            const now = new Date();

            const user = User.reconstitute({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email,
                createdAt: now,
                updatedAt: now,
            });

            expect(user.id).toBe('123e4567-e89b-12d3-a456-426614174000');
            expect(user.name).toBe('John Doe');
            expect(user.email.value).toBe('john@example.com');
        });
    });
});
