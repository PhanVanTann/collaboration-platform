import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  readonly client: Redis;

  constructor(config: ConfigService) {
    this.client = new Redis(config.getOrThrow<string>('REDIS_URL'), {
      maxRetriesPerRequest: null, // BullMQ yêu cầu null, không được đặt số
      lazyConnect: false,
    });

    this.client.on('error', (err) => this.logger.error('Lỗi kết nối Redis', err));
  }

  /** Tạo kết nối riêng — Socket.IO adapter cần kênh pub và sub tách biệt */
  duplicate(): Redis {
    return this.client.duplicate();
  }

  async isHealthy(): Promise<boolean> {
    try {
      return (await this.client.ping()) === 'PONG';
    } catch (error) {
      this.logger.error('Redis không phản hồi', error as Error);
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }
}
