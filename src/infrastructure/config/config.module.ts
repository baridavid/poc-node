import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
    appConfig,
    swaggerConfig,
    loggingConfig,
    corsConfig,
    databaseConfig,
    awsConfig,
} from './configuration';
import { validate } from './env.validation';
import { AppConfigService } from './config.service';

/**
 * Determine which .env file to load based on NODE_ENV.
 */
function getEnvFilePath(): string {
    const env = process.env.NODE_ENV || 'development';

    const envFileMap: Record<string, string> = {
        development: '.env.dev',
        preproduction: '.env.pre',
        staging: '.env.stg',
        production: '.env.prod',
        test: '.env.test',
    };

    return envFileMap[env] || '.env.dev';
}

/**
 * Global configuration module.
 * Loads environment-specific configuration and provides typed access.
 */
@Global()
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: [getEnvFilePath(), '.env'],
            load: [appConfig, swaggerConfig, loggingConfig, corsConfig, databaseConfig, awsConfig],
            validate,
            expandVariables: true,
            cache: true,
        }),
    ],
    providers: [AppConfigService],
    exports: [AppConfigService],
})
export class AppConfigModule { }
