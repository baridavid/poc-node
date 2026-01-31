import { Controller, Get } from '@nestjs/common';

/**
 * Health Controller - handles health check endpoints.
 */
@Controller('health')
export class HealthController {
    /**
     * Health check endpoint.
     * GET /health
     */
    @Get()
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
    ready(): { status: string; timestamp: string } {
        return {
            status: 'ready',
            timestamp: new Date().toISOString(),
        };
    }
}
