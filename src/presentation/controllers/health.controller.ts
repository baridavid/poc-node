import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

/**
 * Health check response DTO.
 */
class HealthCheckResponse {
    status: string;
    timestamp: string;
    uptime: number;
}

/**
 * Readiness check response DTO.
 */
class ReadinessResponse {
    status: string;
    timestamp: string;
}

/**
 * Health Controller - handles health check endpoints.
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
    /**
     * Health check endpoint.
     * GET /health
     */
    @Get()
    @ApiOperation({
        summary: 'Health check',
        description: 'Returns the health status of the application.',
    })
    @ApiResponse({
        status: 200,
        description: 'Application is healthy',
        type: HealthCheckResponse,
    })
    check(): { status: string; timestamp: string; uptime: number } {
        return {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    }

    /**
     * Readiness check endpoint.
     * GET /health/ready
     */
    @Get('ready')
    @ApiOperation({
        summary: 'Readiness check',
        description: 'Returns the readiness status of the application.',
    })
    @ApiResponse({
        status: 200,
        description: 'Application is ready',
        type: ReadinessResponse,
    })
    ready(): { status: string; timestamp: string } {
        return {
            status: 'ready',
            timestamp: new Date().toISOString(),
        };
    }
}
