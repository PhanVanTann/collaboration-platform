import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { Worker, type Processor } from 'bullmq';
import IORedis from 'ioredis';

/**
 * Tiến trình worker chạy nền — tách khỏi API để việc nặng không chặn request.
 *
 * Ba hàng đợi TÁCH BIỆT, không gộp chung: tính chất công việc khác hẳn nhau
 * nên nếu dùng chung một hàng đợi thì một đợt tính điểm ghép đội chạy 3 phút
 * sẽ chặn toàn bộ email khôi phục mật khẩu xếp sau nó (tắc đầu hàng).
 *
 * Độ song song đặt theo tính chất, không đặt bừa:
 *   matching    nặng CPU      -> thấp, bằng số nhân CPU rảnh
 *   mail        chờ mạng      -> cao, phần lớn thời gian ngồi đợi SMTP
 *   maintenance chạy ban đêm  -> tuần tự cho dễ lần lỗi
 *
 * Chi tiết: docs/diagrams/07-architecture.md mục 7.3.1
 */

const logger = new Logger('Worker');

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null, // BullMQ bắt buộc null
});

const num = (key: string, fallback: number): number => {
  const v = Number(process.env[key]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

type QueueName = 'matching' | 'mail' | 'maintenance';

const QUEUES: Record<QueueName, { concurrency: number; handler: Processor }> = {
  matching: {
    concurrency: num('WORKER_CONCURRENCY_MATCHING', 2),
    handler: async (job) => {
      logger.log(`[matching] nhận việc ${job.name} #${job.id}`);
      // TODO: tính điểm khớp theo docs/matchmaking.md
      //       score = 40·S + 15·A + 15·T + 20·R + 10·G − phạt
    },
  },
  mail: {
    concurrency: num('WORKER_CONCURRENCY_MAIL', 20),
    handler: async (job) => {
      logger.log(`[mail] nhận việc ${job.name} #${job.id}`);
      // TODO: gửi email qua SMTP
    },
  },
  maintenance: {
    concurrency: num('WORKER_CONCURRENCY_MAINTENANCE', 1),
    handler: async (job) => {
      logger.log(`[maintenance] nhận việc ${job.name} #${job.id}`);
      // TODO: dọn thông báo quá 30 ngày (FR-NOTI-07),
      //       đánh dấu gợi ý hết hạn EXPIRED, huỷ gợi ý STALE
    },
  },
};

function start(): void {
  const requested = (process.env.WORKER_QUEUES ?? 'matching,mail,maintenance')
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is QueueName => s in QUEUES);

  if (requested.length === 0) {
    logger.error('WORKER_QUEUES không khớp hàng đợi nào — worker thoát');
    process.exit(1);
  }

  const workers = requested.map((name) => {
    const { concurrency, handler } = QUEUES[name];
    const worker = new Worker(name, handler, { connection, concurrency });

    worker.on('failed', (job, err) => {
      logger.error(`[${name}] việc #${job?.id} thất bại: ${err.message}`);
    });

    logger.log(`[${name}] đang chạy, độ song song ${concurrency}`);
    return worker;
  });

  // Tắt êm: chờ việc đang chạy xong rồi mới thoát, không bỏ dở giữa chừng
  const shutdown = async (signal: string): Promise<void> => {
    logger.log(`Nhận ${signal}, đang đóng worker…`);
    await Promise.all(workers.map((w) => w.close()));
    await connection.quit();
    process.exit(0);
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

start();
