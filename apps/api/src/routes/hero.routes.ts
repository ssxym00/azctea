import { Router, Request, Response } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/auth.middleware';
import { ApiResponse, HeroConfig, CreateHeroConfigInput, UpdateHeroConfigInput } from '@azctea/shared';
import { HeroService } from '../services/hero.service';
import { uploadFile } from '../services/cos.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * 获取所有首屏配置（需要认证）
 */
router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const heroConfigs = await HeroService.getAllHeroConfigs();
    const response: ApiResponse<HeroConfig[]> = { success: true, data: heroConfigs };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to get all hero configs:', error);
    const response: ApiResponse<null> = { success: false, error: '获取首屏配置列表失败' };
    res.status(500).json(response);
  }
});

/**
 * 获取激活状态的首屏配置（公开访问，用于公共页面）
 */
router.get('/active', async (req: Request, res: Response) => {
  try {
    const heroConfig = await HeroService.getActiveHeroConfig();

    // 禁用缓存
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    res.setHeader('X-Cache-Control', 'no-cache');
    res.setHeader('Last-Modified', new Date().toUTCString());

    const response: ApiResponse<HeroConfig | null> = { success: true, data: heroConfig };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to get active hero config:', error);
    const response: ApiResponse<null> = { success: false, error: '获取激活首屏配置失败' };
    res.status(500).json(response);
  }
});

/**
 * 获取单个首屏配置（需要认证）
 */
router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const heroConfig = await HeroService.getHeroConfigById(id);

    if (!heroConfig) {
      const response: ApiResponse<null> = { success: false, error: '首屏配置不存在' };
      return res.status(404).json(response);
    }

    const response: ApiResponse<HeroConfig> = { success: true, data: heroConfig };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to get hero config by id:', error);
    const response: ApiResponse<null> = { success: false, error: '获取首屏配置失败' };
    res.status(500).json(response);
  }
});

/**
 * 创建首屏配置（需要认证）
 */
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const data: CreateHeroConfigInput = req.body;
    const heroConfig = await HeroService.createHeroConfig(data);
    const response: ApiResponse<HeroConfig> = { success: true, data: heroConfig };
    res.status(201).json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to create hero config:', error);
    const response: ApiResponse<null> = { success: false, error: '创建首屏配置失败' };
    res.status(500).json(response);
  }
});

/**
 * 更新首屏配置（需要认证）
 */
router.put('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data: UpdateHeroConfigInput = req.body;
    const heroConfig = await HeroService.updateHeroConfig(id, data);

    if (!heroConfig) {
      const response: ApiResponse<null> = { success: false, error: '首屏配置不存在' };
      return res.status(404).json(response);
    }

    const response: ApiResponse<HeroConfig> = { success: true, data: heroConfig };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to update hero config:', error);
    const response: ApiResponse<null> = { success: false, error: '更新首屏配置失败' };
    res.status(500).json(response);
  }
});

/**
 * 删除首屏配置（需要认证）
 */
router.delete('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = await HeroService.deleteHeroConfig(id);

    if (!success) {
      const response: ApiResponse<null> = { success: false, error: '首屏配置不存在或删除失败' };
      return res.status(404).json(response);
    }

    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: { message: '首屏配置删除成功' }
    };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to delete hero config:', error);
    const response: ApiResponse<null> = { success: false, error: '删除首屏配置失败' };
    res.status(500).json(response);
  }
});

/**
 * 切换首屏配置激活状态（需要认证）
 */
router.patch('/:id/toggle-status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const heroConfig = await HeroService.toggleHeroConfigStatus(id);

    if (!heroConfig) {
      const response: ApiResponse<null> = { success: false, error: '首屏配置不存在' };
      return res.status(404).json(response);
    }

    const response: ApiResponse<HeroConfig> = { success: true, data: heroConfig };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to toggle hero config status:', error);
    const response: ApiResponse<null> = { success: false, error: '切换首屏配置状态失败' };
    res.status(500).json(response);
  }
});

/**
 * 上传首屏背景图片（需要认证）
 */
router.post('/upload', authenticateToken, upload.single('image'), async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) {
      const response: ApiResponse<null> = { success: false, error: '未找到上传的文件' };
      return res.status(400).json(response);
    }

    const imageUrl = await uploadFile(file.buffer, 'azctea/落地页管理/首屏设置', file.originalname);

    const response: ApiResponse<{ imageUrl: string }> = {
      success: true,
      data: { imageUrl }
    };
    res.json(response);
  } catch (error) {
    console.error('[HeroRoutes] Failed to upload hero background:', error);
    const response: ApiResponse<null> = { success: false, error: '上传首屏背景图片失败' };
    res.status(500).json(response);
  }
});

export default router;