import { PrismaClient } from '../src/generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

// 使用环境变量或默认配置创建 PostgreSQL 连接池
const connectionString = process.env.DATABASE_URL || 'postgresql://azctea:Sj04013606@localhost:5432/azctea?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 开始种子数据填充...');

  // 检查是否已有管理员账号 (通过用户名查找)
  const existingAdmin = await prisma.user.findUnique({
    where: { username: 'admin' }
  });

  if (!existingAdmin) {
    // 创建默认管理员账号
    const hashedPassword = await bcrypt.hash('123456', 10);

    const admin = await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@azctea.com',
        password: hashedPassword,
        role: 'ADMIN',
      }
    });

    console.log('✅ 已创建默认管理员账号:');
    console.log('   用户名: admin');
    console.log('   密码: 123456');
    console.log('   邮箱: admin@azctea.com');
    console.log('   角色: ADMIN');
  } else {
    console.log('ℹ️ 管理员账号已存在，跳过创建');
    console.log('   用户名: admin');
    console.log('   角色:', existingAdmin.role);
  }

  console.log('🎉 种子数据填充完成!');
}

main()
  .catch((e) => {
    console.error('❌ 种子数据填充失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
