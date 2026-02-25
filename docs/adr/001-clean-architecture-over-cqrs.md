# ADR-001: Clean Architecture with Services over CQRS

| Field       | Value                  |
|-------------|------------------------|
| **Status**  | Accepted               |
| **Date**    | 2026-02-24             |
| **Authors** | Architecture Team      |

## Context

During the design phase of the POC Node ECS project, we evaluated whether to implement the **CQRS (Command Query Responsibility Segregation)** pattern in addition to Clean Architecture.

CQRS separates the read side (queries) from the write side (commands) of an application. In a NestJS context, this typically involves:

- `@nestjs/cqrs` module
- Command Bus, Query Bus, and Event Bus
- Separate Command Handlers and Query Handlers
- Domain Events with Event Handlers

```
CQRS Pattern:
┌──────────────────┐    ┌──────────────────┐
│   Command Side   │    │   Query Side     │
│  (Write/Mutate)  │    │   (Read-only)    │
│                  │    │                  │
│  CreateUserCmd   │    │  GetUserQuery    │
│  UpdateUserCmd   │    │  GetAllUsersQry  │
│  DeleteUserCmd   │    │                  │
└──────────────────┘    └──────────────────┘
        │                       │
    CommandBus              QueryBus
        │                       │
   CommandHandlers         QueryHandlers
```

## Decision

**We decided NOT to implement CQRS** and instead use a simpler **Service-based approach** within Clean Architecture.

The Application Layer uses injectable services (`UserService`) that encapsulate both read and write operations, with dependencies injected via NestJS's built-in DI container.

```
Current Approach:
┌─────────────────────────┐
│      UserService        │
│  create()    (write)    │
│  update()    (write)    │
│  delete()    (write)    │
│  findById()  (read)     │
│  findAll()   (read)     │
└─────────────────────────┘
         │
    IUserRepository (injected)
```

## Rationale

### 1. Current Complexity Does Not Justify CQRS

| Factor | Our Project | Needed for CQRS? |
|--------|-------------|-------------------|
| Number of entities | 1 (User) | Needs complex domain |
| Operations | Simple CRUD | Needs different read/write models |
| Read/Write model shape | Same DTO output | Needs divergent shapes |
| Scale requirements | POC-level | Needs high-scale asymmetric loads |
| Side effects per operation | 0-1 | Needs complex event chains |

### 2. CQRS Would Add Unnecessary Overhead

Implementing CQRS for this project would introduce:

- **~15-20 additional files** (commands, queries, handlers, events)
- **More indirection**: a simple user creation would flow through `Controller → CommandBus → CreateUserCommandHandler → Repository` instead of `Controller → UserService → Repository`
- **Steeper learning curve** for new developers joining the team
- **No functional benefit**: the `CreateUserHandler` would do the exact same thing `UserService.create()` already does

### 3. Clean Architecture Already Provides Good Separation

Our current architecture already achieves:

- **Separation of concerns**: each layer has a clear responsibility
- **Dependency inversion**: domain layer defines interfaces, infrastructure implements them
- **Testability**: services can be tested with mocked repositories
- **Framework independence**: domain and application layers don't depend on NestJS

### 4. CQRS Can Be Adopted Incrementally Later

If requirements change, CQRS can be introduced without rewriting the entire application. The migration path would be:

1. Install `@nestjs/cqrs`
2. Convert service methods into command/query handlers
3. Update controllers to use command/query buses
4. Add event handlers as needed

## When to Reconsider This Decision

This decision should be revisited if:

- The domain grows to **10+ entities** with complex aggregate relationships
- We need **separate read and write databases** (e.g., PostgreSQL for writes, Elasticsearch for reads)
- We're moving to an **event-driven microservices architecture** where domain events need to be published across service boundaries
- We're implementing **Event Sourcing** (storing events as the source of truth instead of current state)
- There's a **significant asymmetry** between read and write loads (e.g., 10,000:1 read-to-write ratio)

## Pragmatic Middle Ground (If Needed)

If a lighter form of read/write separation is ever needed, we can split the service into two classes without the full CQRS infrastructure:

```typescript
// No CommandBus/QueryBus needed
UserCommandService  →  create(), update(), delete()
UserQueryService    →  findById(), findAll()
```

This gives mental separation without the indirection overhead.

## Consequences

### Positive

- ✅ Simpler codebase, easier to understand and maintain
- ✅ Fewer files and less boilerplate
- ✅ Faster onboarding for new developers
- ✅ Appropriate level of abstraction for the current scope

### Negative

- ❌ If the domain grows significantly, refactoring to CQRS later requires more effort than starting with it
- ❌ No built-in event publishing mechanism (can be added separately if needed)

### Neutral

- Services handle both reads and writes, which is standard for most CRUD applications
- The door remains open to adopt CQRS incrementally
