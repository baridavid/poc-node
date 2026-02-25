# ADR-003: Unit Tests on Domain and Application Layers Only

| Field       | Value                  |
|-------------|------------------------|
| **Status**  | Accepted               |
| **Date**    | 2026-01-31             |
| **Authors** | Architecture Team      |

## Context

During the project setup, we needed to define a testing strategy that aligns with Clean Architecture principles. The question was: **where should unit tests live, and which layers should they target?**

## Decision

**Unit tests target only the Domain and Application layers.** The Presentation and Infrastructure layers are covered by E2E/integration tests.

### Test Structure

```
test/
├── unit/                          # Unit Tests
│   ├── domain/                    # Domain Layer
│   │   ├── entities/             # Entity business rules
│   │   └── value-objects/        # Value Object validation
│   └── application/              # Application Layer
│       └── services/             # Service/Use Case logic
│
└── e2e/                           # E2E/Integration Tests
    └── app.e2e-spec.ts           # Full HTTP request/response cycle
```

### Coverage Configuration

Jest is configured to collect coverage **only** from Domain and Application layers:

```json
{
  "collectCoverageFrom": [
    "src/domain/**/*.(t|j)s",
    "src/application/**/*.(t|j)s",
    "!src/**/*.module.ts",
    "!src/**/index.ts"
  ]
}
```

## Rationale

### 1. Clean Architecture Testing Pyramid

In Clean Architecture, the inner layers contain the **core business logic** — this is what unit tests should verify:

```
┌─────────────────────────────────────────────┐
│  Presentation    →  E2E / Integration tests │  (HTTP, validation)
├─────────────────────────────────────────────┤
│  Application     →  Unit tests              │  (business orchestration)
├─────────────────────────────────────────────┤
│  Domain          →  Unit tests              │  (business rules)
├─────────────────────────────────────────────┤
│  Infrastructure  →  E2E / Integration tests │  (database, external APIs)
└─────────────────────────────────────────────┘
```

### 2. Domain and Application Tests Are Pure

- **No external dependencies** — repositories are mocked
- **Fast execution** — no I/O, no HTTP, no database
- **Deterministic** — no flaky tests from network issues
- **Focus on business rules** — validate invariants, not framework behavior

### 3. Presentation and Infrastructure Tests Need Integration

- Controllers depend on the HTTP framework (NestJS/Express)
- Repositories depend on actual databases or storage
- These are better tested through the full stack via E2E tests

## Consequences

### Positive

- ✅ Unit tests run fast (no I/O)
- ✅ Tests focus on business logic, not framework wiring
- ✅ Coverage metrics reflect meaningful business code
- ✅ Aligns with Clean Architecture principles

### Negative

- ❌ Controller logic is only tested via E2E tests (slower feedback)
- ❌ Repository edge cases might be missed without integration tests

### Mitigation

- E2E tests cover the critical paths through Presentation and Infrastructure
- Controller tests can be added as needed for complex transformation logic
