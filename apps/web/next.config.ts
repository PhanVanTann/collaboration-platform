import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const here = path.dirname(fileURLToPath(import.meta.url));

const config: NextConfig = {
  reactStrictMode: true,
  // Gom sẵn dependency cần thiết vào .next/standalone nên image
  // production nhẹ hơn nhiều so với copy cả node_modules
  output: 'standalone',
  // Cần chỉ rõ gốc monorepo để standalone gom đúng dependency từ workspace
  outputFileTracingRoot: path.join(here, '../../'),
};

export default config;
