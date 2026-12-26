import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // .env nằm ở gốc monorepo, dùng chung cho cả api và web
      envFilePath: ['../../.env'],
      validate: validateEnv,
    }),
    PrismaModule,
    RedisModule,
    HealthModule,
    // Các module nghiệp vụ thêm dần theo docs/specification.md mục 7.2:
    // AuthModule, UsersModule, ProjectsModule, JoinRequestsModule,
    // MatchingModule, MessagingModule, QaModule, ReviewsModule,
    // NotificationsModule, BillingModule
  ],
})
export class AppModule {}
