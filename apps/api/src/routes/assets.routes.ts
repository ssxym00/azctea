import { Router, Request, Response } from 'express';
import multer from 'multer';
import { ApiResponse, SiteAsset, CreateSiteAssetInput, UpdateSiteAssetInput } from '@azctea/shared';
import { prisma } from '../lib/prisma';
import { deleteFile, uploadFile } from '../services/cos.service';
import { authenticateToken } from '../middleware/auth.middleware';

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

// 从完整的COS URL中提取Object Key的辅助函数
function getKeyFromUrl(fullUrl: string): string {
  if (!fullUrl) return '';
  try {
    const urlObj = new URL(fullUrl);
    const path = urlObj.pathname.startsWith('/') ? urlObj.pathname.slice(1) : urlObj.pathname;
    return decodeURIComponent(path); // 解码以处理中文字符
  } catch (e) {
    // 如果解析失败，尝试解码原始字符串（可能是相对路径）
    return decodeURIComponent(fullUrl);
  }
}

/**
 * GET /api/assets - 获取所有网站资源
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const assets = await prisma.siteAsset.findMany({
      orderBy: { name: 'asc' },
    });

    const response: ApiResponse<SiteAsset[]> = {
      success: true,
      data: assets,
    };

    res.json(response);
  } catch (error) {
    console.error('获取网站资源列表失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取网站资源列表失败',
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/assets/:key - 获取单个网站资源详情
 */
router.get('/:key', async (req: Request, res: Response) => {
  try {
    const { key } = req.params;

    const asset = await prisma.siteAsset.findUnique({
      where: { key },
    });

    if (!asset) {
      const response: ApiResponse<null> = {
        success: false,
        error: '网站资源不存在',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<SiteAsset> = {
      success: true,
      data: asset,
    };

    res.json(response);
  } catch (error) {
    console.error('获取网站资源详情失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取网站资源详情失败',
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/assets - 创建新网站资源
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const data: CreateSiteAssetInput = req.body;

    // 基础验证
    if (!data.key || !data.name) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少必要字段 (key, name)',
      };
      return res.status(400).json(response);
    }

    // 检查 key 是否已存在
    const existingAsset = await prisma.siteAsset.findUnique({
      where: { key: data.key },
    });

    if (existingAsset) {
      const response: ApiResponse<null> = {
        success: false,
        error: '该资源键已存在',
      };
      return res.status(409).json(response);
    }

    const asset = await prisma.siteAsset.create({
      data: {
        key: data.key,
        name: data.name,
        imageUrl: data.imageUrl,
        description: data.description,
      },
    });

    const response: ApiResponse<SiteAsset> = {
      success: true,
      data: asset,
      message: '网站资源创建成功',
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('创建网站资源失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '创建网站资源失败',
    };
    res.status(500).json(response);
  }
});

/**
 * PUT /api/assets/:key - 更新网站资源 (基于 key)
 */
router.put('/:key', async (req: Request, res: Response) => {
  try {
    const { key } = req.params;
    const data: UpdateSiteAssetInput = req.body;

    // 检查资源是否存在
    const existingAsset = await prisma.siteAsset.findUnique({
      where: { key },
    });
    if (!existingAsset) {
      const response: ApiResponse<null> = {
        success: false,
        error: '网站资源不存在',
      };
      return res.status(404).json(response);
    }

    // 比较图片并删除旧图片
    if (existingAsset.imageUrl && data.imageUrl && existingAsset.imageUrl !== data.imageUrl) {
      try {
        await deleteFile(existingAsset.imageUrl);
      } catch (error) {
        console.error('删除旧图片失败:', existingAsset.imageUrl, error);
        // 继续更新，不因删除失败而中断
      }
    }

    const asset = await prisma.siteAsset.update({
      where: { key },
      data,
    });

    const response: ApiResponse<SiteAsset> = {
      success: true,
      data: asset,
      message: '网站资源更新成功',
    };

    res.json(response);
  } catch (error) {
    console.error('更新网站资源失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '更新网站资源失败',
    };
    res.status(500).json(response);
  }
});

/**
 * DELETE /api/assets/delete-file - 通过URL删除文件 (用于直接删除COS文件，不涉及数据库记录)
 * 使用查询参数而不是请求体，以避免DELETE请求体的问题
 */
router.delete('/delete-file', authenticateToken, async (req: Request, res: Response) => {
  try {
    const url = req.query.url as string;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // 从URL中提取Object Key
    const key = getKeyFromUrl(url);
    console.log(`[Assets] 删除文件 - URL: ${url} -> Key: ${key}`);

    // 使用Key删除COS文件
    await deleteFile(key);

    return res.json({ success: true });
  } catch (error) {
    console.error('[Assets] Delete failed:', error);
    return res.status(500).json({ error: 'Delete failed' });
  }
});

/**
 * DELETE /api/assets/:key - 删除网站资源 (基于 key)
 */
router.delete('/:key', async (req: Request, res: Response) => {
  try {
    const { key } = req.params;

    // 检查资源是否存在并获取图片URL
    const existingAsset = await prisma.siteAsset.findUnique({
      where: { key },
    });
    if (!existingAsset) {
      const response: ApiResponse<null> = {
        success: false,
        error: '网站资源不存在',
      };
      return res.status(404).json(response);
    }

    // 删除 COS 图片
    if (existingAsset.imageUrl) {
      try {
        await deleteFile(existingAsset.imageUrl);
      } catch (error) {
        console.error('删除 COS 图片失败:', existingAsset.imageUrl, error);
        // 继续删除数据库记录
      }
    }

    // 删除数据库记录
    const asset = await prisma.siteAsset.delete({
      where: { key },
    });

    const response: ApiResponse<SiteAsset> = {
      success: true,
      data: asset,
      message: '网站资源删除成功',
    };

    res.json(response);
  } catch (error) {
    console.error('删除网站资源失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '删除网站资源失败',
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/assets/upload - 上传网站资源图片
 */
router.post('/upload', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: 'no file' });
    }
    const url = await uploadFile(req.file.buffer, 'azctea/落地页管理/背景图设置', req.file.originalname);
    return res.json({ success: true, data: url });
  } catch (err) {
    console.error('upload asset image failed', err);
    return res.status(500).json({ success: false, error: 'upload failed' });
  }
});


export default router;
