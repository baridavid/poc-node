import { registerAs } from '@nestjs/config';

/**
 * Application configuration.
 */
export const appConfig = registerAs('app', () => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    apiPrefix: process.env.API_PREFIX || 'api',
    apiVersion: process.env.API_VERSION || 'v1',
}));

/**
 * Swagger configuration.
 */
export const swaggerConfig = registerAs('swagger', () => ({
    enabled: process.env.SWAGGER_ENABLED === 'true',
    title: process.env.SWAGGER_TITLE || 'POC Node ECS API',
    description: process.env.SWAGGER_DESCRIPTION || 'Clean Architecture Node.js API',
    version: process.env.SWAGGER_VERSION || '1.0.0',
    path: process.env.SWAGGER_PATH || 'api/docs',
}));

/**
 * Logging configuration.
 */
export const loggingConfig = registerAs('logging', () => ({
    level: process.env.LOG_LEVEL || 'info',
}));

/**
 * CORS configuration.
 */
export const corsConfig = registerAs('cors', () => ({
    enabled: process.env.CORS_ENABLED === 'true',
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
}));

/**
 * Database configuration (example for future use).
 */
export const databaseConfig = registerAs('database', () => ({
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    name: process.env.DATABASE_NAME || 'poc_db',
    user: process.env.DATABASE_USER || 'user',
    password: process.env.DATABASE_PASSWORD || 'password',
    ssl: process.env.DATABASE_SSL === 'true',
}));

/**
 * AWS configuration (example for future use).
 */
export const awsConfig = registerAs('aws', () => ({
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
}));
