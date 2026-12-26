'use client';

import { useEffect, useState } from 'react';

type Health = {
  status: string;
  checks: { database: string; redis: string };
};

/**
 * Gọi /api/v1/health qua Nginx — cùng tên miền nên không dính CORS.
 * Khi chạy `npm run dev` không qua Nginx thì đặt NEXT_PUBLIC_API_URL
 * thành http://localhost:4000/api/v1
 */
export function HealthBadge() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL ?? '/api/v1';
    fetch(`${base}/health`)
      .then((r) => r.json())
      .then(setHealth)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="status down">Không gọi được API: {error}</p>;
  if (!health) return <p className="status">Đang kiểm tra kết nối…</p>;

  return (
    <ul className="status-list">
      <li className={health.checks.database === 'up' ? 'up' : 'down'}>
        PostgreSQL: {health.checks.database === 'up' ? 'đã kết nối' : 'mất kết nối'}
      </li>
      <li className={health.checks.redis === 'up' ? 'up' : 'down'}>
        Redis: {health.checks.redis === 'up' ? 'đã kết nối' : 'mất kết nối'}
      </li>
    </ul>
  );
}
