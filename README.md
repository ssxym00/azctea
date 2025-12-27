# AZCTEA 全栈项目

基于 pnpm workspace 的 Monorepo 架构的全栈应用。

## 技术栈

- **Frontend**: Next.js 15.4.10 + React 19.1.1 + TypeScript 5.9.3 + Tailwind CSS 3.4.17
- **Backend**: Express 4.21.0 + Prisma 7.2.0 + PostgreSQL 18
- **Package Manager**: pnpm 10.24.0
- **Node.js**: 24.12.0

## 项目结构

```
azctea/
├── .env                    # 根环境变量
├── pnpm-workspace.yaml     # Workspace 配置
├── package.json            # 根配置
├── apps/
│   ├── web/                # Next.js 前端应用
│   └── api/                # Express + Prisma 后端 API
└── packages/
    └── shared/             # 共享类型和配置
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 数据库设置

确保 PostgreSQL 18 已安装并运行，然后推送数据库 schema：

```bash
cd apps/api
pnpm prisma:push
```

### 3. 生成 Prisma Client

```bash
cd apps/api
pnpm prisma:generate
```

### 4. 启动开发服务器

```bash
# 启动所有服务
pnpm dev

# 或者分别启动
pnpm --filter @azctea/web dev      # 前端开发服务器 (http://localhost:3000)
pnpm --filter @azctea/api dev      # 后端 API 服务器 (http://localhost:4000)
```

## 环境变量

根目录的 `.env` 文件包含：

```
DATABASE_URL="postgresql://azctea:Sj04013606@localhost:5432/azctea?schema=public"
```

## 可用脚本

### 根目录

- `pnpm dev` - 启动所有服务的开发模式
- `pnpm build` - 构建所有服务
- `pnpm lint` - 运行所有服务的 linting

### 前端 (apps/web)

- `pnpm dev` - 启动 Next.js 开发服务器
- `pnpm build` - 构建生产版本
- `pnpm start` - 启动生产服务器
- `pnpm lint` - 运行 ESLint

### 后端 (apps/api)

- `pnpm dev` - 启动 Express 开发服务器 (带热重载)
- `pnpm build` - 编译 TypeScript
- `pnpm start` - 启动生产服务器
- `pnpm prisma:generate` - 生成 Prisma Client
- `pnpm prisma:push` - 推送数据库 schema
- `pnpm prisma:studio` - 打开 Prisma Studio

### 共享包 (packages/shared)

- `pnpm build` - 编译 TypeScript 类型定义
- `pnpm dev` - 监听模式编译

## API 端点

- `GET /` - API 状态检查
- `GET /health` - 健康检查

## 开发说明

- 所有包版本已锁定以确保一致性
- 使用 workspace 协议在包之间共享依赖
- Prisma 7 使用新的配置格式 (`prisma.config.ts`)
- 前端使用 App Router 和最新的 React 19 特性
