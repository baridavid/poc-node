# ADR-002: NestJS for ECS, Not Lambda

| Field       | Value                  |
|-------------|------------------------|
| **Status**  | Accepted               |
| **Date**    | 2026-02-24             |
| **Authors** | Architecture Team      |

## Context

We evaluated whether **NestJS** is an appropriate framework for this project, considering it could be deployed either as a container on **AWS ECS** or as a serverless function on **AWS Lambda**.

NestJS is a full-featured framework that includes:

- Dependency Injection (DI) container
- Module system
- Decorators for routing, validation, and middleware
- Built-in support for Swagger, configuration, testing
- RxJS integration

## Decision

**We chose NestJS as the framework, deployed exclusively on AWS ECS (containers).**

NestJS is **NOT recommended for AWS Lambda** due to cold start performance concerns. If Lambda functions are needed in the future, they should be built as separate lightweight handlers.

## Rationale

### 1. NestJS Cold Start Impact on Lambda

NestJS has a non-trivial dependency tree that significantly impacts Lambda cold starts:

| Approach | Zipped Bundle | Cold Start (512MB) | Cold Start (1024MB) |
|----------|--------------|--------------------|--------------------|
| **Raw handler** | ~1-2 MB | ~50-150ms | ~30-80ms |
| **Fastify / Hono** | ~3-5 MB | ~150-300ms | ~100-200ms |
| **Express (vanilla)** | ~5-8 MB | ~200-400ms | ~150-300ms |
| **NestJS** | ~15-30 MB | ~800ms-3s | ~500ms-1.5s |

### 2. Why NestJS Is Heavy

The DI container bootstrap is the primary bottleneck. On every Lambda cold start, NestJS must:

1. **Download the bundle** from S3 to the execution environment (~200-500ms for ~20MB)
2. **Parse all modules** and resolve the dependency graph (~300-800ms)
3. **Instantiate all providers** and run initialization hooks (~100-300ms)

This overhead is paid on **every cold start**, before any business logic executes.

The NestJS dependency chain includes:

```
@nestjs/core           → DI container, module system
@nestjs/common         → decorators, pipes, guards
@nestjs/platform-express → Express HTTP adapter
reflect-metadata       → decorator metadata reflection
rxjs                   → reactive extensions (full library)
class-validator        → validation decorators
class-transformer      → object transformation
@nestjs/swagger        → OpenAPI generation
@nestjs/config         → configuration management
+ transitive dependencies
```

### 3. NestJS Is Excellent for ECS

In ECS, the container starts once and stays running. The framework overhead is a **one-time cost**, amortized across all subsequent requests:

| Factor | ECS (Containers) | Lambda (Functions) |
|--------|------------------|-------------------|
| Startup cost | Paid once | Paid on every cold start |
| Framework bootstrap | ~2-3 seconds (once) | ~2-3 seconds (each cold start) |
| Warm requests | < 5ms overhead | < 5ms overhead |
| Long-running processes | ✅ Supported | ❌ 15-minute limit |
| WebSockets | ✅ Supported | ❌ Not natively |
| Scheduled tasks | ✅ Via @nestjs/schedule | ✅ Via EventBridge |

### 4. ECS Advantages for This Use Case

- **Predictable latency**: no cold starts for users
- **Full NestJS feature set**: middleware, interceptors, guards, WebSockets
- **Connection pooling**: persistent database connections
- **Graceful shutdown**: proper cleanup of resources
- **Health checks**: built-in container health monitoring

## If Lambda Is Needed in the Future

If Lambda functions are required (e.g., for event-driven processing, async tasks, or specific endpoints), we recommend:

### Option A: Lightweight Handlers That Share the Domain Layer

```
poc-node-ecs/                    (ECS — NestJS)
├── src/
│   ├── domain/                  ← Shared domain logic
│   ├── application/
│   ├── infrastructure/
│   └── presentation/            ← NestJS controllers

lambdas/                         (Lambda — No framework)
├── handlers/
│   ├── process-user-event.ts    ← Raw Lambda handler
│   └── send-notification.ts
└── shared/
    └── domain/                  ← Symlink or package reference to domain layer
```

### Option B: Lightweight Framework for Lambda APIs

If a Lambda needs to serve API requests, use a minimal framework like **Hono** or **Fastify**:

```typescript
// Lambda handler with Hono (~3MB, ~200ms cold start)
import { Hono } from 'hono';
import { handle } from 'hono/aws-lambda';
import { UserService } from './application/services/user.service';
import { InMemoryUserRepository } from './infrastructure/repositories';

const app = new Hono();
const repository = new InMemoryUserRepository();
const service = new UserService(repository);

app.get('/users', async (c) => {
  const users = await service.findAll();
  return c.json({ success: true, data: users });
});

export const handler = handle(app);
```

### Option C: Raw Handler for Event Processing

```typescript
// Minimal Lambda handler (~1MB, ~80ms cold start)
export const handler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    const payload = JSON.parse(record.body);
    // Process event directly — no framework overhead
  }
};
```

## Consequences

### Positive

- ✅ Full NestJS feature set available (DI, modules, decorators, Swagger, etc.)
- ✅ Predictable performance with no cold start penalties
- ✅ Rich ecosystem of NestJS plugins and integrations
- ✅ Excellent developer experience and tooling

### Negative

- ❌ Cannot leverage Lambda's pay-per-invocation pricing model
- ❌ ECS requires capacity planning and minimum running instances
- ❌ Container management overhead (vs. fully serverless)

### Neutral

- The domain and application layers are framework-agnostic and can be reused in Lambda handlers if needed
- This decision does not prevent future Lambda adoption for specific use cases

## References

- [NestJS Performance FAQ](https://docs.nestjs.com/faq/performance)
- [AWS Lambda Cold Starts](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html)
- [AWS ECS Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/bestpracticesguide/intro.html)
- [Hono Framework](https://hono.dev/) — Lightweight alternative for Lambda
