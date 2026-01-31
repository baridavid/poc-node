import { plainToInstance } from 'class-transformer';
import {
    IsBoolean,
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
    Max,
    Min,
    validateSync,
} from 'class-validator';

enum Environment {
    Development = 'development',
    PreProduction = 'preproduction',
    Staging = 'staging',
    Production = 'production',
    Test = 'test',
}

enum LogLevel {
    Error = 'error',
    Warn = 'warn',
    Info = 'info',
    Debug = 'debug',
    Verbose = 'verbose',
}

/**
 * Environment variables validation schema.
 */
class EnvironmentVariables {
    @IsEnum(Environment)
    NODE_ENV: Environment;

    @IsNumber()
    @Min(1)
    @Max(65535)
    PORT: number;

    @IsString()
    @IsOptional()
    API_PREFIX?: string;

    @IsString()
    @IsOptional()
    API_VERSION?: string;

    @IsBoolean()
    @IsOptional()
    SWAGGER_ENABLED?: boolean;

    @IsString()
    @IsOptional()
    SWAGGER_TITLE?: string;

    @IsString()
    @IsOptional()
    SWAGGER_DESCRIPTION?: string;

    @IsString()
    @IsOptional()
    SWAGGER_VERSION?: string;

    @IsString()
    @IsOptional()
    SWAGGER_PATH?: string;

    @IsEnum(LogLevel)
    @IsOptional()
    LOG_LEVEL?: LogLevel;

    @IsBoolean()
    @IsOptional()
    CORS_ENABLED?: boolean;

    @IsString()
    @IsOptional()
    CORS_ORIGINS?: string;

    @IsString()
    @IsOptional()
    DATABASE_HOST?: string;

    @IsNumber()
    @IsOptional()
    DATABASE_PORT?: number;

    @IsString()
    @IsOptional()
    DATABASE_NAME?: string;

    @IsString()
    @IsOptional()
    DATABASE_USER?: string;

    @IsString()
    @IsOptional()
    DATABASE_PASSWORD?: string;

    @IsBoolean()
    @IsOptional()
    DATABASE_SSL?: boolean;

    @IsString()
    @IsOptional()
    AWS_REGION?: string;

    @IsString()
    @IsOptional()
    AWS_ACCESS_KEY_ID?: string;

    @IsString()
    @IsOptional()
    AWS_SECRET_ACCESS_KEY?: string;
}

/**
 * Validate environment variables.
 * Throws an error if validation fails.
 */
export function validate(config: Record<string, unknown>) {
    const validatedConfig = plainToInstance(EnvironmentVariables, config, {
        enableImplicitConversion: true,
    });

    const errors = validateSync(validatedConfig, {
        skipMissingProperties: false,
    });

    if (errors.length > 0) {
        const errorMessages = errors.map((error) => {
            const constraints = error.constraints
                ? Object.values(error.constraints).join(', ')
                : 'Unknown error';
            return `${error.property}: ${constraints}`;
        });
        throw new Error(`Environment validation failed:\n${errorMessages.join('\n')}`);
    }

    return validatedConfig;
}
