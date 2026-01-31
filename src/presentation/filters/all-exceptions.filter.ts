import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '@domain/common/errors';

/**
 * Global exception filter that handles all exceptions.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        let status: number;
        let body: object;

        if (exception instanceof DomainError) {
            // Handle domain errors
            const httpException = exception.toHttpException();
            status = httpException.getStatus();
            body = httpException.getResponse() as object;
            this.logger.warn(`Domain error: ${exception.message}`);
        } else if (exception instanceof HttpException) {
            // Handle HTTP exceptions
            status = exception.getStatus();
            body = exception.getResponse() as object;
            this.logger.warn(`HTTP exception: ${exception.message}`);
        } else if (exception instanceof Error) {
            // Handle unexpected errors
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            body = {
                statusCode: status,
                error: 'Internal Server Error',
                message:
                    process.env.NODE_ENV === 'production'
                        ? 'An unexpected error occurred'
                        : exception.message,
            };
            this.logger.error(`Unexpected error: ${exception.message}`, exception.stack);
        } else {
            // Handle unknown errors
            status = HttpStatus.INTERNAL_SERVER_ERROR;
            body = {
                statusCode: status,
                error: 'Internal Server Error',
                message: 'An unexpected error occurred',
            };
            this.logger.error('Unknown error occurred', exception);
        }

        response.status(status).json(body);
    }
}
