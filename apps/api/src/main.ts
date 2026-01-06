import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ApiResponse } from '@azctea/shared';

// Verify COS env loaded
console.log('COS Bucket Env Check:', process.env.TENCENT_BUCKET ? 'Loaded' : 'Missing');

// 导入路由
import plotRoutes from './routes/plot.routes';
import authRoutes from './routes/auth.routes';
import personnelRoutes from './routes/personnel.routes';
import categoryRoutes from './routes/categories.routes';
import assetRoutes from './routes/assets.routes';
import footerRoutes from './routes/footer.routes';
import heroRoutes from './routes/hero.routes';
import uploadRoutes from './routes/upload.routes';
import weatherTemplatesRoutes from './routes/weather-templates.routes';
import gradeTemplatesRoutes from './routes/grade-templates.routes';
import productionStepTemplatesRoutes from './routes/production-step-templates.routes';
import growthRecordsRoutes from './routes/growth-records.routes';

// 环境变量已通过 import 'dotenv/config' 加载

const app = express();
const PORT = process.env.PORT || 4000;

// 中间件
app.use(cors());
app.use(express.json());

// 基础路由
app.get('/', (req, res) => {
  const response: ApiResponse<string> = {
    success: true,
    data: 'AZCTEA API Server is running!'
  };
  res.json(response);
});

// 健康检查
app.get('/health', (req, res) => {
  const response: ApiResponse<{ status: string; timestamp: string }> = {
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString()
    }
  };
  res.json(response);
});

// API 路由
app.use('/api/plots', plotRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/footer', footerRoutes);
app.use('/api/hero', heroRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/personnel', personnelRoutes);
app.use('/api/weather-templates', weatherTemplatesRoutes);
app.use('/api/grade-templates', gradeTemplatesRoutes);
app.use('/api/production-step-templates', productionStepTemplatesRoutes);
app.use('/api/growth-records', growthRecordsRoutes);
app.use('/api/upload', uploadRoutes);

// 404 处理
app.use('*', (req, res) => {
  const response: ApiResponse<null> = {
    success: false,
    error: '接口不存在',
  };
  res.status(404).json(response);
});

// 全局错误处理
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('全局错误:', error);
  const response: ApiResponse<null> = {
    success: false,
    error: '服务器内部错误',
  };
  res.status(500).json(response);
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 AZCTEA API Server running on http://localhost:${PORT}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   GET  /health - 健康检查`);
  console.log(`   POST /api/auth/login - 管理员登录`);
  console.log(`   POST /api/auth/change-password - 修改密码 (需要认证)`);
  console.log(`   GET  /api/plots - 获取所有地块`);
  console.log(`   POST /api/plots - 创建地块`);
  console.log(`   GET  /api/plots/:id - 获取地块详情`);
  console.log(`   PUT  /api/plots/:id - 更新地块`);
  console.log(`   DELETE /api/plots/:id - 删除地块`);
  console.log(`   GET  /api/categories - 获取所有茶叶品类`);
  console.log(`   POST /api/categories - 创建茶叶品类`);
  console.log(`   GET  /api/categories/:id - 获取茶叶品类详情`);
  console.log(`   PUT  /api/categories/:id - 更新茶叶品类`);
  console.log(`   DELETE /api/categories/:id - 删除茶叶品类`);
   console.log(`   GET  /api/assets - 获取所有网站资源`);
   console.log(`   POST /api/assets - 创建网站资源`);
   console.log(`   GET  /api/assets/:key - 获取网站资源详情`);
   console.log(`   PUT  /api/assets/:key - 更新网站资源`);
   console.log(`   DELETE /api/assets/:key - 删除网站资源`);
   console.log(`   GET  /api/footer - 获取页脚配置`);
   console.log(`   PUT  /api/footer - 更新页脚配置`);
   console.log(`   GET  /api/growth-records - 获取生长记录`);
   console.log(`   POST /api/growth-records - 创建/更新生长记录`);
   console.log(`   GET  /api/growth-records/stats/:month - 获取月份统计`);
   console.log(`   POST /api/upload - 通用文件上传 (支持多种类型)`);
});
