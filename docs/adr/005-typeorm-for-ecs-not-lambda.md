# ADR-005: TypeORM for ECS, Lightweight Alternatives for Lambda

| Field       | Value                  |
|-------------|------------------------|
| **Status**  | Accepted               |
| **Date**    | 2026-02-24             |
| **Authors** | Architecture Team      |
| **Related** | [ADR-002](./002-nestjs-for-ecs-not-lambda.md) |

## Context

We evaluated ORM (Object-Relational Mapping) choices for the project, considering the same deployment target distinction discussed in ADR-002: the application runs on **ECS (containers)**, but future workloads might use **Lambda (serverless functions)**.

The key question: **Is TypeORM appropriate for all deployment targets, or should we use different data access strategies for containers vs. serverless?**

## Decision

**TypeORM is the recommended ORM for the ECS-deployed application.** If Lambda functions are introduced in the future, they should use lightweight alternatives such as **Drizzle ORM**, **Kysely**, or raw SQL with **AWS RDS Proxy**.

## Rationale

### 1. TypeORM Bundle Size Impact on Lambda Cold Starts

TypeORM has a large dependency tree that includes metadata reflection, decorator support, migration tooling, schema builder, and multiple dialect drivers:

| ORM / Query Builder | Zipped Bundle Size | Lambda Cold Start Impact |
|----------------------|-------------------|--------------------------|
| **Raw `pg` / `mysql2`** | ~1-2 MB | Minimal (+50-100ms) |
| **Kysely** | ~1-2 MB | Minimal (+50-100ms) |
| **Drizzle ORM** | ~2-3 MB | Low (+100-200ms) |
| **Prisma** | ~8-15 MB | Medium (+300-800ms, binary engine) |
| **TypeORM** | ~10-15 MB | High (+500-1300ms) |

On every Lambda cold start, TypeORM must:

1. Load and parse all entity metadata (~200-500ms)
2. Build internal schema mappings (~100-200ms)
3. Establish a database connection + SSL handshake (~100-500ms)
4. Initialize the connection pool (~50-100ms)

**Total ORM initialization: ~500ms-1.3s**, added on top of any framework cold start time.

### 2. Connection Pool Exhaustion in Lambda

This is the most critical issue. TypeORM is designed for **long-lived processes** with persistent connection pools.

**ECS model (correct)**:

```
┌─────────────────────────────┐
│       ECS Container         │
│  TypeORM Connection Pool    │  ← Created once, reused across all requests
│  ┌─┐ ┌─┐ ┌─┐ ┌─┐ ┌─┐     │
│  │1│ │2│ │3│ │4│ │5│       │     5 connections total
│  └─┘ └─┘ └─┘ └─┘ └─┘     │
└─────────────────────────────┘
```

**Lambda model (problematic)**:

```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐   ... x 50 instances
│ Instance 1   │  │ Instance 2   │  │ Instance 3   │
│ Pool: 5 conn │  │ Pool: 5 conn │  │ Pool: 5 conn │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │ 5               │ 5               │ 5
       ▼                 ▼                 ▼
╔═══════════════════════════════════════════════════╗
║  Database: 250 connections consumed!              ║
║  Typical max limit: 100-200 connections           ║
║  Result: Connection refused errors                ║
╚═══════════════════════════════════════════════════╝
```

Each concurrent Lambda instance creates its **own independent connection pool**. Under load:

- 50 Lambda instances × 5 connections/pool = **250 database connections**
- Most RDS instances support 100-200 max connections
- Result: `too many connections` errors and cascading failures

### 3. Lambda Freeze/Thaw Connection Staleness

AWS Lambda can **freeze** an execution environment between invocations and **thaw** it later. Database connections opened before freezing may become **stale**:

- TCP connections time out silently during freeze
- TypeORM's connection pool doesn't detect stale connections reliably
- Results in random `ECONNRESET` or `Connection terminated unexpectedly` errors
- Requires manual reconnection logic that TypeORM doesn't natively handle well

### 4. TypeORM Is Excellent for ECS

In a containerized environment, none of the above issues apply:

| Factor | ECS Behavior |
|--------|-------------|
| Connection pool | Created once at startup, reused indefinitely |
| Connections per container | Fixed, predictable (e.g., pool size = 10) |
| Total connections | Number of containers × pool size (easily calculable) |
| Connection health | Pool monitors and replaces stale connections |
| Entity metadata | Parsed once at startup, cached in memory |
| Migrations | Run once during deployment, not per request |

## Alternatives for Lambda (If Needed)

### Recommended: AWS RDS Proxy + Lightweight ORM

If Lambda must connect to a relational database, use **RDS Proxy** to manage connection pooling at the infrastructure level:

```
Lambda Instances ──→ RDS Proxy ──→ RDS Database
                     (manages pool,
                      handles idle connections,
                      multiplexes connections)
```

Combined with a lightweight ORM or query builder:

| Tool | Type | Why It's Better for Lambda |
|------|------|---------------------------|
| **Drizzle ORM** | Lightweight ORM | ~2-3 MB, type-safe, SQL-like syntax, fast initialization |
| **Kysely** | Type-safe query builder | ~50 KB, no metadata parsing, instant initialization |
| **Knex.js** | Query builder | Mature, well-tested, small footprint |

### Recommended: DynamoDB for Serverless-Native Workloads

If the Lambda workload doesn't require relational data:

| Feature | DynamoDB |
|---------|----------|
| Connection management | None needed (HTTP API) |
| Cold start impact | Minimal (~50ms for SDK init) |
| Pricing model | Pay-per-request (matches Lambda model) |
| Latency | Single-digit milliseconds |
| Scaling | Automatic, unlimited |

### Not Recommended for Lambda

| Tool | Why Not |
|------|---------|
| **TypeORM** | Heavy bundle, connection pool issues, slow initialization |
| **Prisma** | Large binary engine (~8-15 MB), although Prisma has been improving Lambda support |
| **Sequelize** | Similar issues to TypeORM, heavy initialization |

## ORM Decision Matrix by Deployment Target

| | ECS (Containers) | Lambda (Serverless) |
|---|---|---|
| **TypeORM** | ✅ **Recommended** | ❌ Not recommended |
| **Prisma** | ✅ Good | ⚠️ Possible with optimizations |
| **Drizzle ORM** | ✅ Good | ✅ **Recommended** |
| **Kysely** | ✅ Good | ✅ **Excellent** |
| **Raw SQL** | ✅ Fine | ✅ Fastest |
| **DynamoDB** | ⚠️ Different paradigm | ✅ **Best for serverless** |

## Consequences

### Positive

- ✅ TypeORM provides a rich feature set for ECS: migrations, relations, query builder, decorators
- ✅ Connection pool is created once and reused efficiently in containers
- ✅ Clear guidance prevents connection exhaustion issues in Lambda
- ✅ The domain layer remains ORM-agnostic (repository interfaces)

### Negative

- ❌ If Lambda functions are added later, they cannot share TypeORM infrastructure code
- ❌ Two different data access patterns to maintain if both ECS and Lambda are used

### Mitigations

- The **repository pattern** in our Clean Architecture isolates the ORM choice to the Infrastructure layer
- Domain entities and application services don't know about TypeORM
- Switching ORM for a Lambda-specific repository is a matter of creating a new `Infrastructure` implementation without touching Domain or Application code

### Example: Same Interface, Different Implementations

```typescript
// Domain layer — shared interface
interface IUserRepository {
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<void>;
}

// ECS infrastructure — TypeORM implementation
class TypeOrmUserRepository implements IUserRepository { ... }

// Lambda infrastructure — Drizzle implementation
class DrizzleUserRepository implements IUserRepository { ... }
```

This is a direct benefit of Clean Architecture: the ORM is an **implementation detail** that can vary by deployment target without affecting business logic.
