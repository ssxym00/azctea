import { Router, Request, Response } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { ApiResponse, TeaCategory, CreateTeaCategoryInput, UpdateTeaCategoryInput } from '@azctea/shared';
import { prisma } from '../lib/prisma';
import { deleteFile, uploadFile } from '../services/cos.service';

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Zod validation schemas
const createCategorySchema = z.object({
  name: z.string().min(1, '品类名称不能为空'),
  description: z.string().min(1, '品类描述不能为空'),
  imageUrl: z.string().optional(),
  harvestPeriod: z.string().min(1, '采摘时期不能为空'),
  harvestIcon: z.string().optional(),
  yieldPercentage: z.number().optional(),
  sortOrder: z.number().optional(),

  // Sensory Profile Fields
  aromaType: z.string().optional(),
  aromaIntensity: z.string().optional(),
  tasteInitial: z.string().optional(),
  tasteAfter: z.string().optional(),
  brewCount: z.string().optional(),
  brewTemp: z.string().optional(),
  brewTime: z.string().optional(),

  // Badge Field
  badge: z.string().optional(),

  // Custom Icon Fields
  aromaIcon: z.string().optional(),
  tasteIcon: z.string().optional(),
  brewIcon: z.string().optional(),
  enduranceIcon: z.string().optional(),
});

const updateCategorySchema = createCategorySchema.partial();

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
    // Validate request body with Zod
    const validationResult = createCategorySchema.safeParse(req.body);
    if (!validationResult.success) {
      const response: ApiResponse<null> = {
        success: false,
        error: '输入数据验证失败',
        message: validationResult.error.issues.map(issue => issue.message).join(', '),
      };
      return res.status(400).json(response);
    }

    const data = validationResult.data;

    const category = await prisma.teaCategory.create({
      data: {
        name: data.name,
        description: data.description,
        imageUrl: data.imageUrl,
        harvestPeriod: data.harvestPeriod,
        harvestIcon: data.harvestIcon,
        yieldPercentage: data.yieldPercentage || 0,
        sortOrder: data.sortOrder || 0,
        aromaType: data.aromaType,
        aromaIntensity: data.aromaIntensity,
        tasteInitial: data.tasteInitial,
        tasteAfter: data.tasteAfter,
        brewCount: data.brewCount,
        brewTemp: data.brewTemp,
        brewTime: data.brewTime,
        badge: data.badge,
        aromaIcon: data.aromaIcon,
        tasteIcon: data.tasteIcon,
        brewIcon: data.brewIcon,
        enduranceIcon: data.enduranceIcon,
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

    // Validate request body with Zod
    const validationResult = updateCategorySchema.safeParse(req.body);
    if (!validationResult.success) {
      const response: ApiResponse<null> = {
        success: false,
        error: '输入数据验证失败',
        message: validationResult.error.issues.map(issue => issue.message).join(', '),
      };
      return res.status(400).json(response);
    }

    const data = validationResult.data;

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
      data: {
        name: data.name,
        description: data.description,
        imageUrl: data.imageUrl,
        harvestPeriod: data.harvestPeriod,
        harvestIcon: data.harvestIcon,
        yieldPercentage: data.yieldPercentage,
        sortOrder: data.sortOrder,
        aromaType: data.aromaType,
        aromaIntensity: data.aromaIntensity,
        tasteInitial: data.tasteInitial,
        tasteAfter: data.tasteAfter,
        brewCount: data.brewCount,
        brewTemp: data.brewTemp,
        brewTime: data.brewTime,
        badge: data.badge,
        aromaIcon: data.aromaIcon,
        tasteIcon: data.tasteIcon,
        brewIcon: data.brewIcon,
        enduranceIcon: data.enduranceIcon,
      },
    });

    // 清理被替换或删除的图片文件
    try {
      const fieldsToCheck = ['imageUrl', 'harvestIcon', 'aromaIcon', 'tasteIcon', 'brewIcon', 'enduranceIcon'] as const;

      for (const field of fieldsToCheck) {
        const oldUrl = existingCategory[field];
        const newUrl = data[field];

        // 如果旧的URL存在且新的URL不同（包括被清空的情况），删除旧文件
        if (oldUrl && newUrl !== undefined && oldUrl !== newUrl) {
          console.log(`[Cleanup] 检测到文件变更: ${field} - 删除旧文件`);
          // 异步删除，不阻塞响应
          deleteFile(oldUrl).catch(error => {
            console.error(`[Cleanup] 删除文件失败 ${field}:`, oldUrl, error);
          });
        }
      }
    } catch (error) {
      console.error('[Cleanup] 文件清理过程中发生错误:', error);
      // 不因清理失败而影响主要更新操作
    }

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
 * POST /api/categories/upload - 上传品类图片（封面或图标）
 */
router.post('/upload', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: 'no file' });
    }

    // Get upload type from query parameter
    const uploadType = req.query.type as string;
    let directory = 'azctea/落地页管理/品类管理';

    if (uploadType === 'cover') {
      directory = 'azctea/落地页管理/品类管理/品类封面图片';
    } else if (uploadType === 'icon') {
      directory = 'azctea/落地页管理/品类管理/感官特征图标';
    } else if (uploadType === 'harvest') {
      directory = 'azctea/落地页管理/品类管理/采摘时期图标';
    }

    const url = await uploadFile(req.file.buffer, directory, req.file.originalname);
    return res.json({ success: true, data: url });
  } catch (err) {
    console.error('upload category image failed', err);
    return res.status(500).json({ success: false, error: 'upload failed' });
  }
});

export default router;
