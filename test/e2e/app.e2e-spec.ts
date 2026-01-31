import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/presentation/filters/all-exceptions.filter';

/**
 * E2E Tests for the User API.
 * These tests verify the Presentation and Infrastructure layers
 * by testing the full HTTP request/response cycle.
 */
describe('UserController (e2e)', () => {
    let app: INestApplication;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        );
        app.useGlobalFilters(new AllExceptionsFilter());
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    describe('/api/users (POST)', () => {
        it('should create a user', () => {
            return request(app.getHttpServer())
                .post('/api/users')
                .send({ name: 'John Doe', email: 'john@example.com' })
                .expect(201)
                .expect((res) => {
                    expect(res.body.success).toBe(true);
                    expect(res.body.data.name).toBe('John Doe');
                    expect(res.body.data.email).toBe('john@example.com');
                    expect(res.body.data.id).toBeDefined();
                });
        });

        it('should return 400 for invalid email', () => {
            return request(app.getHttpServer())
                .post('/api/users')
                .send({ name: 'John Doe', email: 'invalid-email' })
                .expect(400);
        });

        it('should return 400 for missing name', () => {
            return request(app.getHttpServer())
                .post('/api/users')
                .send({ email: 'john@example.com' })
                .expect(400);
        });
    });

    describe('/api/users (GET)', () => {
        it('should return all users', () => {
            return request(app.getHttpServer())
                .get('/api/users')
                .expect(200)
                .expect((res) => {
                    expect(res.body.success).toBe(true);
                    expect(Array.isArray(res.body.data)).toBe(true);
                });
        });
    });

    describe('/health (GET)', () => {
        it('should return healthy status', () => {
            return request(app.getHttpServer())
                .get('/health')
                .expect(200)
                .expect((res) => {
                    expect(res.body.status).toBe('healthy');
                    expect(res.body.timestamp).toBeDefined();
                });
        });
    });
});
