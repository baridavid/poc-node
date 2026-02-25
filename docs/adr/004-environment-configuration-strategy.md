# ADR-004: Environment Configuration Strategy

| Field       | Value                  |
|-------------|------------------------|
| **Status**  | Accepted               |
| **Date**    | 2026-01-31             |
| **Authors** | Architecture Team      |

## Context

The application needs to run across multiple environments with different configurations (logging levels, CORS origins, Swagger availability, database connections, etc.).

We needed a strategy for managing environment-specific settings that is:

- **Safe**: sensitive values are not hardcoded
- **Flexible**: easy to add new environments
- **Validated**: invalid configuration fails fast at startup
- **Type-safe**: configuration is accessed through typed interfaces

## Decision

We adopted a **file-based environment configuration** strategy using `@nestjs/config` with the following components:

### 1. Environment Files

| File | Environment | `NODE_ENV` Value |
|------|-------------|-----------------|
| `.env.dev` | Development | `development` |
| `.env.pre` | Pre-production | `preproduction` |
| `.env.stg` | Staging | `staging` |
| `.env.prod` | Production | `production` |

### 2. Automatic Environment Selection

The `ConfigModule` automatically loads the correct `.env` file based on `NODE_ENV`:

```typescript
function getEnvFilePath(): string {
  const envFileMap = {
    development: '.env.dev',
    preproduction: '.env.pre',
    staging: '.env.stg',
    production: '.env.prod',
  };
  return envFileMap[process.env.NODE_ENV] || '.env.dev';
}
```

### 3. Startup Validation

Environment variables are validated at application startup using `class-validator`. If a required variable is missing or invalid, the application **fails to start** with a descriptive error message.

### 4. Type-Safe Access

Configuration is accessed through the `AppConfigService`, which provides typed getters:

```typescript
const port = configService.app.port;         // number
const isSwaggerOn = configService.swagger.enabled;  // boolean
const origins = configService.cors.origins;  // string[]
```

### 5. Key Differences Across Environments

| Setting | Dev | Pre | Stg | Prod |
|---------|-----|-----|-----|------|
| `LOG_LEVEL` | `debug` | `info` | `info` | `warn` |
| `SWAGGER_ENABLED` | `true` | `true` | `true` | **`false`** |
| `CORS_ORIGINS` | `localhost` | `pre.example.com` | `staging.example.com` | `www.example.com` |

## Rationale

### Why File-Based Configuration?

- **Simple and portable**: `.env` files are a well-understood convention
- **Docker-friendly**: files are copied into the container, `NODE_ENV` selects at runtime
- **CI/CD compatible**: environments can override via `NODE_ENV` environment variable
- **Secrets are separate**: sensitive values (API keys, passwords) should be injected via secrets management (AWS Secrets Manager, Parameter Store) at runtime, not stored in `.env` files

### Why Not Just Environment Variables?

Pure environment variables (no files) are valid, but files provide:

- A **documented template** of all required variables
- **Default values** per environment
- Easy local development setup (copy `.env.example` to `.env.dev`)

### Why Validation at Startup?

Fail-fast validation prevents runtime errors caused by missing or malformed configuration. A missing `PORT` or invalid `NODE_ENV` will crash immediately with a clear error message, rather than failing silently or producing unexpected behavior later.

## Consequences

### Positive

- ✅ Clear separation of environment-specific settings
- ✅ Validated configuration prevents runtime surprises
- ✅ Type-safe access throughout the application
- ✅ Easy to add new environments

### Negative

- ❌ `.env` files should not contain real secrets (use AWS Secrets Manager for production)
- ❌ Changes to configuration variables require updating validation schema

### Future Improvements

- Integrate **AWS Secrets Manager** or **AWS Systems Manager Parameter Store** for sensitive values in production
- Add a `.env.test` for isolated test configuration
