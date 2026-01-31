import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';

/**
 * Script to generate OpenAPI specification without starting the server.
 * Run with: npx ts-node src/generate-openapi.ts
 */
async function generateOpenApi() {
    const app = await NestFactory.create(AppModule, {
        logger: false,
    });

    const config = new DocumentBuilder()
        .setTitle('POC Node ECS API')
        .setDescription(
            `
## Clean Architecture Node.js API

This API follows **Clean Architecture** principles with NestJS framework.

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
        .setVersion('1.0.0')
        .setContact('API Support', 'https://example.com', 'support@example.com')
        .setLicense('MIT', 'https://opensource.org/licenses/MIT')
        .addTag('Users', 'User management operations')
        .addTag('Health', 'Health check endpoints')
        .addServer('http://localhost:3000', 'Local Development')
        .addServer('https://api.example.com', 'Production')
        .build();

    const document = SwaggerModule.createDocument(app, config);

    const openApiPath = path.join(process.cwd(), 'openapi.json');
    fs.writeFileSync(openApiPath, JSON.stringify(document, null, 2));

    console.log(`✅ OpenAPI specification generated: ${openApiPath}`);

    await app.close();
    process.exit(0);
}

generateOpenApi();
