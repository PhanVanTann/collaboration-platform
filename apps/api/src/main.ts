import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // loại bỏ field không khai trong DTO
      forbidNonWhitelisted: true, // báo lỗi nếu client gửi field lạ
      transform: true,
    }),
  );

  // Không cần cấu hình CORS: trình duyệt chỉ thấy một tên miền vì Nginx
  // định tuyến / và /api về cùng một host (xem docs/diagrams/07-architecture.md)

  app.enableShutdownHooks();

  const port = config.get<number>('API_PORT', 4000);
  await app.listen(port, '0.0.0.0');
  logger.log(`API chạy ở cổng ${port}, tiền tố /api/v1`);
}

void bootstrap();
