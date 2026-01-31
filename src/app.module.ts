import { Module } from '@nestjs/common';
import { UserModule, HealthModule } from './modules';

/**
 * Root Application Module.
 * Imports all feature modules.
 */
@Module({
    imports: [UserModule, HealthModule],
})
export class AppModule { }
