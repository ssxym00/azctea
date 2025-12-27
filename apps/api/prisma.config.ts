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
    url: "postgresql://azctea:Sj04013606@localhost:5432/azctea?schema=public",
  },
});
