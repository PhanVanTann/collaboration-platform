import { HealthBadge } from './health-badge';

export default function HomePage() {
  return (
    <main className="shell">
      <header className="masthead">
        <h1 className="wordmark">BẢNG GHÉP ĐỘI</h1>
        <p className="tagline">Nền tảng kết nối người cùng làm dự án</p>
      </header>

      <section className="panel">
        <h2 className="panel-title">Khung dự án đã dựng xong</h2>
        <p>
          Giao diện và máy chủ API đã chạy. Bản mẫu đầy đủ 18 trang nằm ở{' '}
          <code>docs/mockups/</code>, sẽ được chuyển dần sang đây.
        </p>
        <HealthBadge />
      </section>

      <section className="panel">
        <h2 className="panel-title">Việc tiếp theo</h2>
        <ol className="todo">
          <li>Chạy migration đầu tiên để tạo 23 bảng</li>
          <li>Hiện thực module <code>auth</code> và <code>users</code></li>
          <li>Hiện thực module <code>projects</code> và <code>join-requests</code></li>
          <li>Chuyển bản mẫu giao diện sang component thật</li>
        </ol>
      </section>
    </main>
  );
}
