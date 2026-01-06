import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { ApiResponse } from '@azctea/shared';

const router = Router();

// GET /api/production-step-templates - 获取所有制作步骤模板
router.get('/', async (req: Request, res: Response) => {
  try {
    const templates = await prisma.productionStepTemplate.findMany({
      orderBy: { sortOrder: 'asc' }
    });
    const response: ApiResponse<typeof templates> = { success: true, data: templates };
    res.json(response);
  } catch (error) {
    console.error('获取制作步骤模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '获取失败' };
    res.status(500).json(response);
  }
});

// POST /api/production-step-templates - 创建制作步骤模板
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      name,
      sortOrder,
      manualPurpose,
      manualOperation,
      manualSensory,
      manualValue,
      modernPurpose,
      modernOperation,
      modernSensory,
      modernValue
    } = req.body;

    if (!name) {
      const response: ApiResponse<null> = { success: false, error: 'name is required' };
      return res.status(400).json(response);
    }

    const template = await prisma.productionStepTemplate.create({
      data: {
        name,
        sortOrder: sortOrder ? parseInt(sortOrder) : 0,
        manualPurpose,
        manualOperation,
        manualSensory,
        manualValue,
        modernPurpose,
        modernOperation,
        modernSensory,
        modernValue,
      }
    });

    const response: ApiResponse<typeof template> = { success: true, data: template };
    res.status(201).json(response);
  } catch (error) {
    console.error('创建制作步骤模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '创建失败' };
    res.status(500).json(response);
  }
});

// PUT /api/production-step-templates/:id - 更新制作步骤模板
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const {
      name,
      sortOrder,
      manualPurpose,
      manualOperation,
      manualSensory,
      manualValue,
      modernPurpose,
      modernOperation,
      modernSensory,
      modernValue
    } = req.body;

    const existing = await prisma.productionStepTemplate.findUnique({ where: { id } });
    if (!existing) {
      const response: ApiResponse<null> = { success: false, error: '制作步骤模板不存在' };
      return res.status(404).json(response);
    }

    const updated = await prisma.productionStepTemplate.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : existing.sortOrder,
        manualPurpose,
        manualOperation,
        manualSensory,
        manualValue,
        modernPurpose,
        modernOperation,
        modernSensory,
        modernValue,
      }
    });

    const response: ApiResponse<typeof updated> = { success: true, data: updated };
    res.json(response);
  } catch (error) {
    console.error('更新制作步骤模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '更新失败' };
    res.status(500).json(response);
  }
});

// DELETE /api/production-step-templates/:id - 删除制作步骤模板
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const existing = await prisma.productionStepTemplate.findUnique({ where: { id } });
    if (!existing) {
      const response: ApiResponse<null> = { success: false, error: '制作步骤模板不存在' };
      return res.status(404).json(response);
    }

    await prisma.productionStepTemplate.delete({ where: { id } });
    const response: ApiResponse<null> = { success: true, message: '删除成功' };
    res.json(response);
  } catch (error) {
    console.error('删除制作步骤模板失败', error);
    const response: ApiResponse<null> = { success: false, error: '删除失败' };
    res.status(500).json(response);
  }
});

export default router;