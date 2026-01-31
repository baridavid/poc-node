import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';
import { AppConfigService } from './infrastructure/config';
import { AllExceptionsFilter } from '@presentation/filters/all-exceptions.filter';

async function bootstrap() {
    const logger = new Logger('Bootstrap');
    const app = await NestFactory.create(AppModule);

    // Get configuration service
    const configService = app.get(AppConfigService);

    logger.log(`Starting application in ${configService.app.nodeEnv} mode`);

    // Enable CORS based on configuration
    if (configService.cors.enabled) {
        app.enableCors({
            origin: configService.cors.origins,
            credentials: true,
        });
        logger.log(`CORS enabled for origins: ${configService.cors.origins.join(', ')}`);
    }

    // Global validation pipe
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // Global exception filter
    app.useGlobalFilters(new AllExceptionsFilter());

    // Swagger/OpenAPI configuration (conditional based on environment)
    if (configService.swagger.enabled) {
        const swaggerConfig = configService.swagger;

        const config = new DocumentBuilder()
            .setTitle(swaggerConfig.title)
            .setDescription(
                `
## ${swaggerConfig.description}

Environment: **${configService.app.nodeEnv.toUpperCase()}**

### Architecture Layers:
- **Presentation Layer**: REST API endpoints
- **Application Layer**: Business logic orchestration
- **Domain Layer**: Core business rules and entities
- **Infrastructure Layer**: External integrations

### Features:
- User CRUD operations
- Health check endpoints
- Request validation
- Error handling
      `,
            )
            .setVersion(swaggerConfig.version)
            .setContact('API Support', 'https://example.com', 'support@example.com')
            .setLicense('MIT', 'https://opensource.org/licenses/MIT')
            .addTag('Users', 'User management operations')
            .addTag('Health', 'Health check endpoints')
            .addServer(`http://localhost:${configService.app.port}`, 'Local Development')
            .build();

        const document = SwaggerModule.createDocument(app, config);

        // Save OpenAPI JSON to file
        const openApiPath = path.join(process.cwd(), 'openapi.json');
        fs.writeFileSync(openApiPath, JSON.stringify(document, null, 2));
        logger.log(`OpenAPI specification saved to ${openApiPath}`);

        // Setup Swagger UI
        SwaggerModule.setup(swaggerConfig.path, app, document, {
            swaggerOptions: {
                persistAuthorization: true,
                docExpansion: 'list',
                filter: true,
                showRequestDuration: true,
            },
            customSiteTitle: `${swaggerConfig.title} - API Documentation`,
        });

        logger.log(`Swagger UI available at http://localhost:${configService.app.port}/${swaggerConfig.path}`);
    } else {
        logger.log('Swagger UI is disabled for this environment');
    }

    // Start server
    const port = configService.app.port;
    await app.listen(port);

    logger.log(`Application is running on port ${port}`);
    logger.log(`Environment: ${configService.app.nodeEnv}`);
    logger.log(`Log level: ${configService.logging.level}`);

    // Graceful shutdown
    const shutdown = async (signal: string) => {
        logger.log(`Received ${signal}. Shutting down gracefully...`);
        await app.close();
        process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap();
