// Prisma 7 配置
import "dotenv/config";
import { defineConfig } from "prisma/config";
import * as path from "path";

export default defineConfig({
  schema: path.join(__dirname, "prisma/schema.prisma"),
  migrations: {
    path: path.join(__dirname, "prisma/migrations"),
  },
  generator: {
    name: "client",
    provider: "prisma-client-js",
    output: path.join(__dirname, "src/generated/prisma"),
  },
  datasource: {
    // 从环境变量读取 DATABASE_URL，若未设置则回退到 azctea 用户连接（开发）
    url: process.env.DATABASE_URL || "postgresql://azctea:Sj04013606@localhost:5432/azctea?schema=public",
  },
});
