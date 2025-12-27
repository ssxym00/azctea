// 从本地生成的 Prisma Client 导入（确保使用相对路径，避免使用 node_modules 中的 @prisma/client）
import { PrismaClient } from '../generated/prisma';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// 创建 PostgreSQL 连接池
const connectionString = 'postgresql://azctea:Sj04013606@localhost:5432/azctea?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// Prisma 客户端单例模式
// 避免在开发环境中创建多个实例
const globalForPrisma = globalThis as unknown as {
  prisma: any | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: ['query'], // 在开发环境中记录查询
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
