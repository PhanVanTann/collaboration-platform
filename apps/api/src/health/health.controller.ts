import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

/**
 * NFR-OPS-07: phải kiểm tra THẬT kết nối Postgres và Redis.
 * Trả 200 suông là vô dụng — một bản sao mất kết nối CSDL vẫn trả 200
 * ở tầng HTTP trong khi thực chất đã hỏng, khiến bộ cân bằng tải
 * tiếp tục gửi người dùng vào đó.
 */
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check() {
    const [db, cache] = await Promise.all([this.prisma.isHealthy(), this.redis.isHealthy()]);

    const body = {
      status: db && cache ? 'ok' : 'degraded',
      checks: {
        database: db ? 'up' : 'down',
        redis: cache ? 'up' : 'down',
      },
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };

    if (!db || !cache) {
      throw new ServiceUnavailableException(body);
    }
    return body;
  }
}
