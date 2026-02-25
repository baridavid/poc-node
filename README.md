# POC Node ECS - NestJS Clean Architecture

A Node.js 22 application built with **NestJS** following **Clean Architecture** principles, designed for deployment on AWS ECS.

## 🏗️ Architecture

This project follows the **Clean Architecture** pattern with four distinct layers:

```
┌─────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                        │
│  (Controllers, Filters, DTOs with validation)                  │
│  - NestJS Controllers                                          │
│  - Global Exception Filters                                    │
│  - Tested via E2E tests                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                          │
│  (Services, DTOs, Mappers)                                     │
│  - Business logic orchestration                                │
│  - Data transformation                                         │
│  - ✅ Covered by Unit Tests                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DOMAIN LAYER                             │
│  (Entities, Value Objects, Repository Interfaces)              │
│  - Core business rules                                         │
│  - Enterprise-wide logic                                       │
│  - ✅ Covered by Unit Tests                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                         │
│  (Repository Implementations, External Services)               │
│  - Database access                                             │
│  - External API integrations                                   │
│  - Tested via E2E/Integration tests                            │
└─────────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
src/
├── domain/                    # Domain Layer (Core Business Logic)
│   ├── common/               # Base classes (Entity, ValueObject, Errors)
│   ├── entities/             # Domain entities (User, etc.)
│   ├── value-objects/        # Value objects (Email, etc.)
│   └── repositories/         # Repository interfaces
│
├── application/              # Application Layer (Services)
│   ├── dtos/                 # Data Transfer Objects with validation
│   ├── mappers/              # Entity <-> DTO mappers
│   └── services/             # Business logic services
│
├── infrastructure/           # Infrastructure Layer
│   ├── config/              # Configuration module
│   └── repositories/        # Repository implementations
│
├── presentation/             # Presentation Layer (HTTP)
│   ├── controllers/          # NestJS controllers
│   └── filters/              # Exception filters
│
├── modules/                  # NestJS feature modules
├── app.module.ts             # Root application module
├── main.ts                   # Application entry point
└── generate-openapi.ts       # OpenAPI generation script

test/
├── unit/                     # Unit Tests (Domain & Application layers)
└── e2e/                      # E2E Tests (Presentation & Infrastructure)

# Environment files
.env.dev                      # Development environment
.env.pre                      # Pre-production environment
.env.stg                      # Staging environment
.env.prod                     # Production environment
.env.example                  # Example template
```

## ⚙️ Environment Configuration

The application supports multiple environments with automatic configuration loading.

### Environment Files

| File | Environment | Usage |
|------|-------------|-------|
| `.env.dev` | Development | Local development with debug logging |
| `.env.pre` | Pre-production | Pre-release testing |
| `.env.stg` | Staging | Final testing before production |
| `.env.prod` | Production | Live environment (Swagger disabled) |
| `.env.example` | Template | Template for creating new environments |

### Configuration Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment name | `development` |
| `PORT` | Server port | `3000` |
| `API_PREFIX` | API route prefix | `api` |
| `API_VERSION` | API version | `v1` |
| `SWAGGER_ENABLED` | Enable Swagger UI | `true` (disabled in prod) |
| `SWAGGER_TITLE` | API documentation title | `POC Node ECS API` |
| `SWAGGER_DESCRIPTION` | API documentation description | - |
| `SWAGGER_VERSION` | API version for docs | `1.0.0` |
| `SWAGGER_PATH` | Swagger UI route | `api/docs` |
| `LOG_LEVEL` | Logging level | `info` |
| `CORS_ENABLED` | Enable CORS | `true` |
| `CORS_ORIGINS` | Allowed origins (comma-separated) | `http://localhost:3000` |

### Environment Selection

The application automatically loads the correct `.env` file based on `NODE_ENV`:

```bash
# Development (loads .env.dev)
npm run start:dev

# Pre-production (loads .env.pre)
npm run start:pre

# Staging (loads .env.stg)
npm run start:stg

# Production (loads .env.prod)
npm run start:prod
```

### Docker Environment

Pass the environment when running Docker:

```bash
# Development
docker run -p 3000:3000 -e NODE_ENV=development poc-node-ecs

# Production
docker run -p 3000:3000 -e NODE_ENV=production poc-node-ecs

# Or use Docker Compose with environment-specific files
```

## 📖 API Documentation (Swagger/OpenAPI)

This project includes comprehensive API documentation using Swagger/OpenAPI.

### Swagger UI

When the application is running (and `SWAGGER_ENABLED=true`), access the interactive API documentation at:

```
http://localhost:3000/api/docs
```

> **Note**: Swagger is disabled in production by default for security.

### OpenAPI JSON

The OpenAPI specification is available at:

- **Runtime**: `http://localhost:3000/api/docs-json`
- **Static file**: `openapi.json` (generated at startup)

### Generate OpenAPI JSON

To generate the OpenAPI specification without starting the server:

```bash
npm run openapi:generate
```

## 🧪 Testing Strategy (Clean Architecture)

Following Clean Architecture principles, tests are organized by layer:

### Unit Tests (`test/unit/`)

Unit tests focus on the **core business logic** in the Domain and Application layers:

| Layer | What's Tested | Location |
|-------|---------------|----------|
| **Domain** | Entities, Value Objects, Business Rules | `test/unit/domain/` |
| **Application** | Services, Use Cases | `test/unit/application/` |

### E2E Tests (`test/e2e/`)

E2E tests verify the **outer layers** work correctly together:

| Layer | What's Tested | Location |
|-------|---------------|----------|
| **Presentation** | Controllers, HTTP responses, Validation | `test/e2e/` |
| **Infrastructure** | Repository implementations | `test/e2e/` |

## 🚀 Getting Started

### Prerequisites

- Node.js 22.x or later
- npm 10.x or later
- Docker (for containerization)

### Installation

```bash
# Install dependencies
npm install

# Copy example environment
cp .env.example .env.dev
```

### Development

```bash
# Run in development mode with hot reload
npm run start:dev

# Run in debug mode
npm run start:debug

# Format code
npm run format

# Linting
npm run lint
```

### Production

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Testing

```bash
# Run all unit tests (Domain + Application layers)
npm test

# Run only unit tests explicitly
npm run test:unit

# Run tests in watch mode
npm run test:watch

# Run tests with coverage (Domain + Application only)
npm run test:cov

# Run E2E tests (Presentation + Infrastructure)
npm run test:e2e
```

## 🐳 Docker

The project includes a multi-stage Dockerfile optimized for production:

### Build and Run

```bash
# Build the Docker image
docker build -t poc-node-ecs .

# Run for development
docker run -p 3000:3000 -e NODE_ENV=development poc-node-ecs

# Run for staging
docker run -p 3000:3000 -e NODE_ENV=staging poc-node-ecs

# Run for production
docker run -p 3000:3000 -e NODE_ENV=production poc-node-ecs
```

### Docker Image Features

- **Multi-stage build**: Separates build and runtime for smaller image size
- **Node 22 Alpine**: Lightweight base image
- **Non-root user**: Enhanced security
- **Health checks**: Built-in container health monitoring
- **Production optimized**: Only production dependencies included
- **Environment files**: All `.env.*` files included for runtime selection

## 📡 API Endpoints

### Health

| Method | Endpoint        | Description      |
|--------|-----------------|------------------|
| GET    | `/health`       | Health check     |
| GET    | `/health/ready` | Readiness check  |

### Users

| Method | Endpoint          | Description      |
|--------|-------------------|------------------|
| GET    | `/api/users`      | Get all users    |
| POST   | `/api/users`      | Create a user    |
| GET    | `/api/users/:id`  | Get user by ID   |
| PUT    | `/api/users/:id`  | Update a user    |
| DELETE | `/api/users/:id`  | Delete a user    |

### Documentation

| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | `/api/docs`       | Swagger UI               |
| GET    | `/api/docs-json`  | OpenAPI JSON             |

### Example Requests

```bash
# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'

# Get all users
curl http://localhost:3000/api/users

# Get a user by ID
curl http://localhost:3000/api/users/{id}

# Update a user
curl -X PUT http://localhost:3000/api/users/{id} \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane Doe"}'

# Delete a user
curl -X DELETE http://localhost:3000/api/users/{id}
```

## 📦 Dependencies

### Production
- **@nestjs/core**: NestJS core framework
- **@nestjs/common**: Common NestJS utilities
- **@nestjs/config**: Configuration management
- **@nestjs/platform-express**: Express adapter for NestJS
- **@nestjs/swagger**: OpenAPI/Swagger documentation
- **class-validator**: Decorator-based validation
- **class-transformer**: Object transformation
- **uuid**: UUID generation
- **rxjs**: Reactive extensions

### Development
- **@nestjs/testing**: Testing utilities for NestJS
- **Jest**: Testing framework
- **ts-jest**: TypeScript support for Jest
- **TypeScript**: Type safety
- **ESLint + Prettier**: Code quality and formatting

## 🏛️ Clean Architecture Benefits

1. **Independence of Frameworks**: Business rules don't depend on NestJS or any other framework
2. **Testability**: Business rules can be tested independently with Jest
3. **Independence of UI**: The UI can change without changing the rest of the system
4. **Independence of Database**: Business rules are not bound to any specific database
5. **Dependency Injection**: NestJS DI container manages all dependencies

## 📐 Architecture Decision Records (ADR)

Key architectural decisions are documented in [`docs/adr/`](./docs/adr/):

| # | Decision | Status |
|---|----------|--------|
| [001](./docs/adr/001-clean-architecture-over-cqrs.md) | Clean Architecture with Services over CQRS | Accepted |
| [002](./docs/adr/002-nestjs-for-ecs-not-lambda.md) | NestJS for ECS, Not Lambda | Accepted |
| [003](./docs/adr/003-unit-tests-on-domain-and-application-layers.md) | Unit Tests on Domain and Application Layers | Accepted |
| [004](./docs/adr/004-environment-configuration-strategy.md) | Environment Configuration Strategy | Accepted |
| [005](./docs/adr/005-typeorm-for-ecs-not-lambda.md) | TypeORM for ECS, Lightweight Alternatives for Lambda | Accepted |

## 📝 License

MIT
