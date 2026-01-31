import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Application configuration interface.
 */
export interface AppConfig {
    nodeEnv: string;
    port: number;
    apiPrefix: string;
    apiVersion: string;
}

/**
 * Swagger configuration interface.
 */
export interface SwaggerConfig {
    enabled: boolean;
    title: string;
    description: string;
    version: string;
    path: string;
}

/**
 * Logging configuration interface.
 */
export interface LoggingConfig {
    level: string;
}

/**
 * CORS configuration interface.
 */
export interface CorsConfig {
    enabled: boolean;
    origins: string[];
}

/**
 * Database configuration interface.
 */
export interface DatabaseConfig {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
    ssl: boolean;
}

/**
 * AWS configuration interface.
 */
export interface AwsConfig {
    region: string;
    accessKeyId?: string;
    secretAccessKey?: string;
}

/**
 * Configuration service for accessing typed configuration.
 */
@Injectable()
export class AppConfigService {
    constructor(private readonly configService: ConfigService) { }

    get app(): AppConfig {
        return this.configService.get<AppConfig>('app')!;
    }

    get swagger(): SwaggerConfig {
        return this.configService.get<SwaggerConfig>('swagger')!;
    }

    get logging(): LoggingConfig {
        return this.configService.get<LoggingConfig>('logging')!;
    }

    get cors(): CorsConfig {
        return this.configService.get<CorsConfig>('cors')!;
    }

    get database(): DatabaseConfig {
        return this.configService.get<DatabaseConfig>('database')!;
    }

    get aws(): AwsConfig {
        return this.configService.get<AwsConfig>('aws')!;
    }

    get isDevelopment(): boolean {
        return this.app.nodeEnv === 'development';
    }

    get isProduction(): boolean {
        return this.app.nodeEnv === 'production';
    }

    get isStaging(): boolean {
        return this.app.nodeEnv === 'staging';
    }

    get isPreProduction(): boolean {
        return this.app.nodeEnv === 'preproduction';
    }

    get isTest(): boolean {
        return this.app.nodeEnv === 'test';
    }
}
