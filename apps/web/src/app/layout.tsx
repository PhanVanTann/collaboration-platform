import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bảng Ghép Đội',
  description: 'Nền tảng kết nối người cùng làm dự án',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
