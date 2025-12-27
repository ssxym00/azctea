import { Router, Request, Response } from 'express';
import multer from 'multer';
import { ApiResponse, TeaCategory, CreateTeaCategoryInput, UpdateTeaCategoryInput } from '@azctea/shared';
import { prisma } from '../lib/prisma';
import { deleteFile, uploadFile } from '../services/cos.service';

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

/**
 * GET /api/categories - 获取所有茶叶品类
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.teaCategory.findMany({
      orderBy: { sortOrder: 'asc' },
    });

    const response: ApiResponse<TeaCategory[]> = {
      success: true,
      data: categories,
    };

    res.json(response);
  } catch (error) {
    console.error('获取茶叶品类列表失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取茶叶品类列表失败',
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/categories/:id - 获取单个茶叶品类详情
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const category = await prisma.teaCategory.findUnique({
      where: { id },
    });

    if (!category) {
      const response: ApiResponse<null> = {
        success: false,
        error: '茶叶品类不存在',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<TeaCategory> = {
      success: true,
      data: category,
    };

    res.json(response);
  } catch (error) {
    console.error('获取茶叶品类详情失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取茶叶品类详情失败',
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/categories - 创建新茶叶品类
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const data: CreateTeaCategoryInput = req.body;

    // 基础验证
    if (!data.name || !data.description || !data.harvestPeriod) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少必要字段',
      };
      return res.status(400).json(response);
    }

    const category = await prisma.teaCategory.create({
      data: {
        name: data.name,
        description: data.description,
        imageUrl: data.imageUrl,
        harvestPeriod: data.harvestPeriod,
        yieldPercentage: data.yieldPercentage || 0,
        sortOrder: data.sortOrder || 0,
      },
    });

    const response: ApiResponse<TeaCategory> = {
      success: true,
      data: category,
      message: '茶叶品类创建成功',
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('创建茶叶品类失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '创建茶叶品类失败',
    };
    res.status(500).json(response);
  }
});

/**
 * PUT /api/categories/:id - 更新茶叶品类
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data: UpdateTeaCategoryInput = req.body;

    // 检查品类是否存在
    const existingCategory = await prisma.teaCategory.findUnique({
      where: { id },
    });
    if (!existingCategory) {
      const response: ApiResponse<null> = {
        success: false,
        error: '茶叶品类不存在',
      };
      return res.status(404).json(response);
    }

    // 比较图片并删除旧图片
    if (existingCategory.imageUrl && data.imageUrl && existingCategory.imageUrl !== data.imageUrl) {
      try {
        await deleteFile(existingCategory.imageUrl);
      } catch (error) {
        console.error('删除旧图片失败:', existingCategory.imageUrl, error);
        // 继续更新，不因删除失败而中断
      }
    }

    const category = await prisma.teaCategory.update({
      where: { id },
      data,
    });

    const response: ApiResponse<TeaCategory> = {
      success: true,
      data: category,
      message: '茶叶品类更新成功',
    };

    res.json(response);
  } catch (error) {
    console.error('更新茶叶品类失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '更新茶叶品类失败',
    };
    res.status(500).json(response);
  }
});

/**
 * DELETE /api/categories/:id - 删除茶叶品类
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 检查品类是否存在并获取图片URL
    const existingCategory = await prisma.teaCategory.findUnique({
      where: { id },
    });
    if (!existingCategory) {
      const response: ApiResponse<null> = {
        success: false,
        error: '茶叶品类不存在',
      };
      return res.status(404).json(response);
    }

    // 删除 COS 图片
    if (existingCategory.imageUrl) {
      try {
        await deleteFile(existingCategory.imageUrl);
      } catch (error) {
        console.error('删除 COS 图片失败:', existingCategory.imageUrl, error);
        // 继续删除数据库记录
      }
    }

    // 删除数据库记录
    const category = await prisma.teaCategory.delete({
      where: { id },
    });

    const response: ApiResponse<TeaCategory> = {
      success: true,
      data: category,
      message: '茶叶品类删除成功',
    };

    res.json(response);
  } catch (error) {
    console.error('删除茶叶品类失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '删除茶叶品类失败',
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/categories/upload - 上传品类封面图片
 */
router.post('/upload', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: 'no file' });
    }
    const url = await uploadFile(req.file.buffer, 'azctea/落地页管理/品类管理', req.file.originalname);
    return res.json({ success: true, data: url });
  } catch (err) {
    console.error('upload category image failed', err);
    return res.status(500).json({ success: false, error: 'upload failed' });
  }
});

export default router;
