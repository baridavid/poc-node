import { Module } from '@nestjs/common';
import { USER_REPOSITORY } from '@domain/repositories/user.repository';
import { InMemoryUserRepository } from '@infrastructure/repositories/in-memory-user.repository';
import { UserService } from '@application/services/user.service';
import { UserController, HealthController } from '@presentation/controllers';

/**
 * User Module - encapsulates all user-related components.
 */
@Module({
    controllers: [UserController],
    providers: [
        UserService,
        {
            provide: USER_REPOSITORY,
            useClass: InMemoryUserRepository,
        },
    ],
    exports: [UserService],
})
export class UserModule { }

/**
 * Health Module - encapsulates health check components.
 */
@Module({
    controllers: [HealthController],
})
export class HealthModule { }
