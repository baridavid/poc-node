import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Base Domain Error class.
 * All domain-specific errors should extend this class.
 */
export abstract class DomainError extends Error {
    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }

    abstract toHttpException(): HttpException;
}

/**
 * Error thrown when an entity is not found.
 */
export class EntityNotFoundError extends DomainError {
    constructor(
        public readonly entityName: string,
        public readonly entityId: string,
    ) {
        super(`${entityName} with id '${entityId}' was not found.`);
    }

    toHttpException(): HttpException {
        return new HttpException(
            {
                statusCode: HttpStatus.NOT_FOUND,
                error: 'Not Found',
                message: this.message,
            },
            HttpStatus.NOT_FOUND,
        );
    }
}

/**
 * Error thrown when a validation fails.
 */
export class ValidationError extends DomainError {
    constructor(public readonly errors: string[]) {
        super(`Validation failed: ${errors.join(', ')}`);
    }

    toHttpException(): HttpException {
        return new HttpException(
            {
                statusCode: HttpStatus.BAD_REQUEST,
                error: 'Validation Error',
                message: this.message,
                details: this.errors,
            },
            HttpStatus.BAD_REQUEST,
        );
    }
}

/**
 * Error thrown when a business rule is violated.
 */
export class BusinessRuleViolationError extends DomainError {
    constructor(public readonly rule: string) {
        super(`Business rule violated: ${rule}`);
    }

    toHttpException(): HttpException {
        return new HttpException(
            {
                statusCode: HttpStatus.CONFLICT,
                error: 'Business Rule Violation',
                message: this.message,
            },
            HttpStatus.CONFLICT,
        );
    }
}
