# AZCTEA 项目初始化脚本
# 用于 Windows PowerShell 环境
# 执行前请确保在项目根目录 (D:\Soft\chaye\CYweb\Cursor\azctea)

Write-Host "🚀 开始初始化 AZCTEA 全栈项目..." -ForegroundColor Green

# 1. 检查 Node.js 和 pnpm 版本
Write-Host "📋 检查环境版本..." -ForegroundColor Yellow
$nodeVersion = node --version
$pnpmVersion = pnpm --version
Write-Host "Node.js: $nodeVersion (要求: 24.12.0)" -ForegroundColor Cyan
Write-Host "pnpm: $pnpmVersion (要求: 10.24.0)" -ForegroundColor Cyan

# 2. 安装根目录依赖 (如果需要)
Write-Host "📦 安装根目录依赖..." -ForegroundColor Yellow
pnpm install

# 3. 构建共享包
Write-Host "🔨 构建共享包..." -ForegroundColor Yellow
pnpm --filter @azctea/shared build

# 4. 生成 Prisma Client
Write-Host "🗄️ 生成 Prisma Client..." -ForegroundColor Yellow
pnpm --filter @azctea/api prisma:generate

# 5. 推送数据库 Schema (需要 PostgreSQL 运行)
Write-Host "🗃️ 推送数据库 Schema..." -ForegroundColor Yellow
Write-Host "⚠️ 确保 PostgreSQL 18 已启动并可连接" -ForegroundColor Red
pnpm --filter @azctea/api prisma:push

# 6. 验证安装
Write-Host "✅ 验证安装..." -ForegroundColor Yellow
pnpm --filter @azctea/api build
pnpm --filter @azctea/web build

Write-Host "🎉 项目初始化完成!" -ForegroundColor Green
Write-Host ""
Write-Host "📖 接下来你可以运行:" -ForegroundColor Cyan
Write-Host "  pnpm dev              # 启动所有开发服务器" -ForegroundColor White
Write-Host "  pnpm --filter @azctea/web dev     # 仅启动前端" -ForegroundColor White
Write-Host "  pnpm --filter @azctea/api dev     # 仅启动后端" -ForegroundColor White
Write-Host ""
Write-Host "🌐 服务地址:" -ForegroundColor Cyan
Write-Host "  前端: http://localhost:3000" -ForegroundColor White
Write-Host "  后端: http://localhost:4000" -ForegroundColor White
