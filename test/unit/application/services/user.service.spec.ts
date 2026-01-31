import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from '../../../../src/application/services/user.service';
import {
    IUserRepository,
    USER_REPOSITORY,
} from '../../../../src/domain/repositories/user.repository';
import { User } from '../../../../src/domain/entities/user.entity';
import {
    BusinessRuleViolationError,
    EntityNotFoundError,
} from '../../../../src/domain/common/errors';

describe('UserService', () => {
    let service: UserService;
    let repository: jest.Mocked<IUserRepository>;

    beforeEach(async () => {
        const mockRepository: jest.Mocked<IUserRepository> = {
            findById: jest.fn(),
            findByEmail: jest.fn(),
            findAll: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            exists: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UserService,
                {
                    provide: USER_REPOSITORY,
                    useValue: mockRepository,
                },
            ],
        }).compile();

        service = module.get<UserService>(UserService);
        repository = module.get(USER_REPOSITORY);
    });

    describe('create', () => {
        it('should create a new user successfully', async () => {
            repository.findByEmail.mockResolvedValue(null);
            repository.save.mockResolvedValue();

            const result = await service.create({
                name: 'John Doe',
                email: 'john@example.com',
            });

            expect(result.name).toBe('John Doe');
            expect(result.email).toBe('john@example.com');
            expect(result.id).toBeDefined();
            expect(result.createdAt).toBeDefined();
            expect(result.updatedAt).toBeDefined();
            expect(repository.save).toHaveBeenCalled();
        });

        it('should throw BusinessRuleViolationError if email already exists', async () => {
            const existingUser = User.create({
                id: 'existing-id',
                name: 'Existing User',
                email: 'john@example.com',
            });
            repository.findByEmail.mockResolvedValue(existingUser);

            await expect(
                service.create({
                    name: 'John Doe',
                    email: 'john@example.com',
                }),
            ).rejects.toThrow(BusinessRuleViolationError);

            expect(repository.save).not.toHaveBeenCalled();
        });

        it('should generate a unique ID for each user', async () => {
            repository.findByEmail.mockResolvedValue(null);
            repository.save.mockResolvedValue();

            const result1 = await service.create({
                name: 'User 1',
                email: 'user1@example.com',
            });

            const result2 = await service.create({
                name: 'User 2',
                email: 'user2@example.com',
            });

            expect(result1.id).not.toBe(result2.id);
        });
    });

    describe('findById', () => {
        it('should return a user when found', async () => {
            const user = User.create({
                id: '123e4567-e89b-12d3-a456-426614174000',
                name: 'John Doe',
                email: 'john@example.com',
            });
            repository.findById.mockResolvedValue(user);

            const result = await service.findById('123e4567-e89b-12d3-a456-426614174000');

            expect(result.id).toBe('123e4567-e89b-12d3-a456-426614174000');
            expect(result.name).toBe('John Doe');
            expect(result.email).toBe('john@example.com');
        });

        it('should throw EntityNotFoundError when user not found', async () => {
            repository.findById.mockResolvedValue(null);

            await expect(service.findById('non-existent-id')).rejects.toThrow(EntityNotFoundError);
        });
    });

    describe('findAll', () => {
        it('should return all users', async () => {
            const users = [
                User.create({ id: '1', name: 'John', email: 'john@example.com' }),
                User.create({ id: '2', name: 'Jane', email: 'jane@example.com' }),
            ];
            repository.findAll.mockResolvedValue(users);

            const result = await service.findAll();

            expect(result).toHaveLength(2);
            expect(result[0]?.name).toBe('John');
            expect(result[1]?.name).toBe('Jane');
        });

        it('should return empty array when no users exist', async () => {
            repository.findAll.mockResolvedValue([]);

            const result = await service.findAll();

            expect(result).toHaveLength(0);
            expect(result).toEqual([]);
        });
    });

    describe('update', () => {
        it('should update user name successfully', async () => {
            const user = User.create({
                id: '123',
                name: 'John Doe',
                email: 'john@example.com',
            });
            repository.findById.mockResolvedValue(user);
            repository.save.mockResolvedValue();

            const result = await service.update('123', { name: 'Jane Doe' });

            expect(result.name).toBe('Jane Doe');
            expect(result.email).toBe('john@example.com');
            expect(repository.save).toHaveBeenCalled();
        });

        it('should update user email successfully', async () => {
            const user = User.create({
                id: '123',
                name: 'John Doe',
                email: 'john@example.com',
            });
            repository.findById.mockResolvedValue(user);
            repository.findByEmail.mockResolvedValue(null);
            repository.save.mockResolvedValue();

            const result = await service.update('123', { email: 'newemail@example.com' });

            expect(result.email).toBe('newemail@example.com');
            expect(repository.save).toHaveBeenCalled();
        });

        it('should update both name and email', async () => {
            const user = User.create({
                id: '123',
                name: 'John Doe',
                email: 'john@example.com',
            });
            repository.findById.mockResolvedValue(user);
            repository.findByEmail.mockResolvedValue(null);
            repository.save.mockResolvedValue();

            const result = await service.update('123', {
                name: 'Jane Doe',
                email: 'jane@example.com',
            });

            expect(result.name).toBe('Jane Doe');
            expect(result.email).toBe('jane@example.com');
        });

        it('should throw EntityNotFoundError when user not found', async () => {
            repository.findById.mockResolvedValue(null);

            await expect(service.update('non-existent', { name: 'New Name' })).rejects.toThrow(
                EntityNotFoundError,
            );

            expect(repository.save).not.toHaveBeenCalled();
        });

        it('should throw BusinessRuleViolationError if new email already exists for another user', async () => {
            const user = User.create({
                id: '123',
                name: 'John Doe',
                email: 'john@example.com',
            });
            const otherUser = User.create({
                id: '456',
                name: 'Other User',
                email: 'other@example.com',
            });
            repository.findById.mockResolvedValue(user);
            repository.findByEmail.mockResolvedValue(otherUser);

            await expect(service.update('123', { email: 'other@example.com' })).rejects.toThrow(
                BusinessRuleViolationError,
            );

            expect(repository.save).not.toHaveBeenCalled();
        });

        it('should allow updating to the same email (no change)', async () => {
            const user = User.create({
                id: '123',
                name: 'John Doe',
                email: 'john@example.com',
            });
            repository.findById.mockResolvedValue(user);
            repository.save.mockResolvedValue();

            // When email is the same, it shouldn't check for duplicates
            const result = await service.update('123', { email: 'john@example.com' });

            expect(result.email).toBe('john@example.com');
            expect(repository.findByEmail).not.toHaveBeenCalled();
        });
    });

    describe('delete', () => {
        it('should delete an existing user', async () => {
            repository.exists.mockResolvedValue(true);
            repository.delete.mockResolvedValue();

            await service.delete('123');

            expect(repository.delete).toHaveBeenCalledWith('123');
        });

        it('should throw EntityNotFoundError when user not found', async () => {
            repository.exists.mockResolvedValue(false);

            await expect(service.delete('non-existent')).rejects.toThrow(EntityNotFoundError);

            expect(repository.delete).not.toHaveBeenCalled();
        });
    });
});
