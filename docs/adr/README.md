# Architecture Decision Records (ADR)

This directory contains the Architecture Decision Records for the **POC Node ECS** project.

## What is an ADR?

An Architecture Decision Record captures an important architectural decision made along with its context and consequences. Each ADR describes a single decision and is numbered sequentially.

## ADR Index

| # | Title | Status | Date |
|---|-------|--------|------|
| [001](./001-clean-architecture-over-cqrs.md) | Clean Architecture with Services over CQRS | Accepted | 2026-02-24 |
| [002](./002-nestjs-for-ecs-not-lambda.md) | NestJS for ECS, Not Lambda | Accepted | 2026-02-24 |
| [003](./003-unit-tests-on-domain-and-application-layers.md) | Unit Tests on Domain and Application Layers Only | Accepted | 2026-01-31 |
| [004](./004-environment-configuration-strategy.md) | Environment Configuration Strategy | Accepted | 2026-01-31 |
| [005](./005-typeorm-for-ecs-not-lambda.md) | TypeORM for ECS, Lightweight Alternatives for Lambda | Accepted | 2026-02-24 |

## ADR Statuses

- **Proposed**: The decision is under discussion
- **Accepted**: The decision has been agreed upon
- **Deprecated**: The decision is no longer valid
- **Superseded**: The decision has been replaced by a new ADR
