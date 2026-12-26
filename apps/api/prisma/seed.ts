import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

/**
 * Dữ liệu danh mục ban đầu.
 *
 * Chỉ seed các bảng DANH MỤC (trường, ngành, kỹ năng, thẻ, loại dự án, vai trò)
 * — đây là thứ hệ thống cần có sẵn mới chạy được, không phải dữ liệu mẫu.
 *
 * Nguyên tắc: danh mục mở nên tách thành bảng riêng thay vì enum, để thêm
 * giá trị mới chỉ cần insert chứ không phải sửa mã và chạy migration.
 * Xem docs/specification.md mục 9.1
 */

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL ?? '',
});
const prisma = new PrismaClient({ adapter });

const SCHOOLS = [
  'Đại học Bách Khoa Hà Nội',
  'Đại học Quốc gia Hà Nội',
  'Đại học Công nghệ - ĐHQGHN',
  'Đại học Khoa học Tự nhiên - ĐHQGHN',
  'Đại học Kinh tế Quốc dân',
  'Đại học FPT',
  'Đại học Bách Khoa TP.HCM',
  'Đại học Khoa học Tự nhiên TP.HCM',
];

const MAJORS = [
  'Công nghệ thông tin',
  'Khoa học máy tính',
  'Kỹ thuật phần mềm',
  'An toàn thông tin',
  'Khoa học dữ liệu',
  'Hệ thống thông tin',
  'Thiết kế đồ hoạ',
  'Truyền thông đa phương tiện',
  'Quản trị kinh doanh',
  'Marketing',
];

const SKILLS = [
  // Lập trình giao diện
  'React', 'Next.js', 'Vue', 'TypeScript', 'JavaScript', 'HTML/CSS', 'Tailwind CSS',
  // Lập trình máy chủ
  'Node.js', 'NestJS', 'Python', 'Django', 'Java', 'Spring Boot', 'PHP', 'Laravel', 'Go',
  // Cơ sở dữ liệu
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
  // Di động
  'Flutter', 'React Native', 'Kotlin', 'Swift',
  // Dữ liệu và AI
  'Machine Learning', 'Deep Learning', 'Pandas', 'TensorFlow', 'PyTorch',
  // Thiết kế
  'Figma', 'Adobe Illustrator', 'Adobe Photoshop', 'UI/UX',
  // Hạ tầng và kiểm thử
  'Docker', 'Kubernetes', 'CI/CD', 'Git', 'Testing', 'Linux',
];

const TAGS = [
  'Web', 'Mobile', 'AI', 'Dữ liệu', 'Thiết kế', 'Game',
  'Giáo dục', 'Y tế', 'Thương mại điện tử', 'Mạng xã hội',
  'Công cụ nội bộ', 'Mã nguồn mở', 'Nghiên cứu', 'Fintech',
];

/** Loại dự án — trước đây là enum, tách bảng để thêm loại mới không cần migrate */
const PROJECT_TYPES = [
  { name: 'course_project', label: 'Đồ án môn học' },
  { name: 'personal_learning', label: 'Dự án cá nhân' },
  { name: 'hackathon', label: 'Cuộc thi / Hackathon' },
  { name: 'club_research', label: 'CLB / Nghiên cứu khoa học' },
  { name: 'other', label: 'Khác' },
];

/** Vai trò cấp hệ thống — KHÔNG nhầm với ProjectRole (vị trí tuyển trong dự án) */
const ROLES = [
  { name: 'free', description: 'Gói miễn phí, dùng được mọi chức năng cốt lõi' },
  { name: 'vip', description: 'Gói trả phí, nới giới hạn số lượng' },
  { name: 'admin', description: 'Quản trị viên: xử lý vi phạm, quản lý danh mục' },
];

async function main(): Promise<void> {
  console.log('Bắt đầu seed danh mục…\n');

  for (const name of SCHOOLS) {
    await prisma.school.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`  ${SCHOOLS.length} trường`);

  for (const name of MAJORS) {
    await prisma.major.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`  ${MAJORS.length} ngành`);

  for (const name of SKILLS) {
    await prisma.skill.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`  ${SKILLS.length} kỹ năng`);

  for (const name of TAGS) {
    await prisma.tag.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`  ${TAGS.length} thẻ chủ đề`);

  for (const type of PROJECT_TYPES) {
    await prisma.projectType.upsert({
      where: { name: type.name },
      update: { label: type.label },
      create: type,
    });
  }
  console.log(`  ${PROJECT_TYPES.length} loại dự án`);

  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }
  console.log(`  ${ROLES.length} vai trò hệ thống`);

  console.log('\nSeed xong.');
}

main()
  .catch((e: unknown) => {
    console.error('Seed thất bại:', e);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
