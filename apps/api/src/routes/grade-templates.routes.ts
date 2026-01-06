import { Router, Request, Response } from 'express';
import multer from 'multer';
import { prisma } from '../lib/prisma';
import cosService from '../services/cos.service';
import { ApiResponse } from '@azctea/shared';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// GET /api/grade-templates - 获取所有等级模板
router.get('/', async (req: Request, res: Response) => {
  try {
    const templates = await prisma.gradeTemplate.findMany({
      orderBy: { sortOrder: 'asc' }
    });
    const response: ApiResponse<typeof templates> = { success: true, data: templates };
    res.json(response);
  } catch (error) {
    console.error('获取等级模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '获取失败' };
    res.status(500).json(response);
  }
});

// POST /api/grade-templates - 创建等级模板
router.post('/', upload.single('icon'), async (req: Request, res: Response) => {
  try {
    const { name, sortOrder, isActive } = req.body;

    if (!name) {
      const response: ApiResponse<null> = { success: false, error: 'name is required' };
      return res.status(400).json(response);
    }

    let iconUrl: string | undefined = undefined;
    if (req.file && req.file.buffer) {
      try {
        iconUrl = await cosService.uploadGradeIcon(req.file.buffer, req.file.originalname);
      } catch (err) {
        console.error('等级图标上传失败', err);
        const response: ApiResponse<null> = { success: false, error: '图标上传失败' };
        return res.status(500).json(response);
      }
    }

    const template = await prisma.gradeTemplate.create({
      data: {
        name,
        iconUrl: iconUrl || '',
        sortOrder: sortOrder ? parseInt(sortOrder) : 0,
        isActive: isActive === 'true' || isActive === true,
      }
    });

    const response: ApiResponse<typeof template> = { success: true, data: template };
    res.status(201).json(response);
  } catch (error) {
    console.error('创建等级模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '创建失败' };
    res.status(500).json(response);
  }
});

// PUT /api/grade-templates/:id - 更新等级模板
router.put('/:id', upload.single('icon'), async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const { name, sortOrder, isActive } = req.body;

    const existing = await prisma.gradeTemplate.findUnique({ where: { id } });
    if (!existing) {
      const response: ApiResponse<null> = { success: false, error: '等级模板不存在' };
      return res.status(404).json(response);
    }

    let iconUrl = existing.iconUrl;
    if (req.file && req.file.buffer) {
      try {
        iconUrl = await cosService.uploadGradeIcon(req.file.buffer, req.file.originalname);
      } catch (err) {
        console.error('等级图标上传失败', err);
        const response: ApiResponse<null> = { success: false, error: '图标上传失败' };
        return res.status(500).json(response);
      }
    }

    const updated = await prisma.gradeTemplate.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        iconUrl,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : existing.sortOrder,
        isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : existing.isActive,
      }
    });

    const response: ApiResponse<typeof updated> = { success: true, data: updated };
    res.json(response);
  } catch (error) {
    console.error('更新等级模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '更新失败' };
    res.status(500).json(response);
  }
});

// DELETE /api/grade-templates/:id - 删除等级模板
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const existing = await prisma.gradeTemplate.findUnique({ where: { id } });
    if (!existing) {
      const response: ApiResponse<null> = { success: false, error: '等级模板不存在' };
      return res.status(404).json(response);
    }

    // 删除关联的 COS 文件
    if (existing.iconUrl) {
      try {
        await cosService.deleteFile(existing.iconUrl);
      } catch (err) {
        console.warn('删除等级图标文件失败', err);
        // 不阻止删除记录
      }
    }

    await prisma.gradeTemplate.delete({ where: { id } });
    const response: ApiResponse<null> = { success: true, message: '删除成功' };
    res.json(response);
  } catch (error) {
    console.error('删除等级模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '删除失败' };
    res.status(500).json(response);
  }
});

export default router;