import { Router, Request, Response } from 'express';
import multer from 'multer';
import { ApiResponse, FooterConfig, UpdateFooterConfigInput } from '@azctea/shared';
import { FooterService } from '../services/footer.service';
import { uploadFile } from '../services/cos.service';

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

/**
 * GET /api/footer - 获取页脚配置 (单例模式)
 * 如果不存在则返回默认空配置
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const footerConfig = await FooterService.ensureFooterConfig();

    // Set aggressive cache-disabling headers specifically for footer endpoint
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    res.setHeader('X-Cache-Control', 'no-cache');
    res.setHeader('Last-Modified', new Date().toUTCString());

    const response: ApiResponse<FooterConfig> = {
      success: true,
      data: footerConfig,
    };

    res.json(response);
  } catch (error) {
    console.error('获取页脚配置失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取页脚配置失败',
    };
    res.status(500).json(response);
  }
});

/**
 * PUT /api/footer - 更新页脚配置 (单例模式，upsert逻辑)
 */
router.put('/', async (req: Request, res: Response) => {
  try {
    const data: UpdateFooterConfigInput = req.body;

    // 使用严格的单例逻辑：忽略前端ID，始终查找第一个记录然后更新或创建
    const footerConfig = await FooterService.updateFooterConfig(data);

    if (!footerConfig) {
      const response: ApiResponse<null> = {
        success: false,
        error: '更新页脚配置失败',
      };
      return res.status(500).json(response);
    }

    // Set cache-disabling headers for PUT response as well
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const response: ApiResponse<FooterConfig> = {
      success: true,
      data: footerConfig,
      message: '页脚配置更新成功',
    };

    res.json(response);
  } catch (error) {
    console.error('更新页脚配置失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '更新页脚配置失败',
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/footer/upload - 上传页脚二维码
 */
router.post('/upload', upload.single('qrCode'), async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: 'no file' });
    }
    const url = await uploadFile(req.file.buffer, 'azctea/落地页管理/页脚设置', req.file.originalname);
    return res.json({ success: true, data: url });
  } catch (err) {
    console.error('upload footer QR code failed', err);
    return res.status(500).json({ success: false, error: 'upload failed' });
  }
});

export default router;
