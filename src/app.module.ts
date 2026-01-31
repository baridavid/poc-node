import { Module } from '@nestjs/common';
import { AppConfigModule } from './infrastructure/config';
import { UserModule, HealthModule } from './modules';

/**
 * Root Application Module.
 * Imports all feature modules.
 */
@Module({
    imports: [AppConfigModule, UserModule, HealthModule],
})
export class AppModule { }
