import { plainToInstance } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength, validateSync } from 'class-validator';

enum NodeEnv {
  development = 'development',
  production = 'production',
  test = 'test',
}

/**
 * Kiểm tra biến môi trường ngay lúc khởi động, không đợi tới lúc dùng mới lỗi.
 * Thiếu JWT_SECRET mà tới lúc có người đăng nhập mới phát hiện thì đã muộn.
 */
class EnvVars {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.development;

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  REDIS_URL!: string;

  @IsInt()
  @Min(1)
  API_PORT = 4000;

  @MinLength(32, { message: 'JWT_SECRET phải dài ít nhất 32 ký tự — sinh bằng: openssl rand -base64 48' })
  JWT_SECRET!: string;

  @IsString()
  JWT_EXPIRES_IN = '15m';

  @MinLength(32, { message: 'JWT_REFRESH_SECRET phải dài ít nhất 32 ký tự' })
  JWT_REFRESH_SECRET!: string;

  @IsString()
  JWT_REFRESH_EXPIRES_IN = '30d';

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_ID?: string;

  @IsOptional()
  @IsString()
  GOOGLE_CLIENT_SECRET?: string;
}

export function validateEnv(raw: Record<string, unknown>): EnvVars {
  const parsed = plainToInstance(EnvVars, raw, { enableImplicitConversion: true });
  const errors = validateSync(parsed, { skipMissingProperties: false });

  if (errors.length > 0) {
    const details = errors
      .map((e) => `  - ${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`)
      .join('\n');
    throw new Error(`Biến môi trường không hợp lệ:\n${details}\n\nXem .env.example để biết cần những gì.`);
  }

  return parsed;
}
