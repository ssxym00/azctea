import { Router, Request, Response } from 'express';
import multer from 'multer';
import { prisma } from '../lib/prisma';
import cosService from '../services/cos.service';
import { ApiResponse } from '@azctea/shared';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/personnel
router.post('/', upload.single('avatar'), async (req: Request, res: Response) => {
  try {
    const { name, role } = req.body;
    const experienceYearsRaw = req.body.experienceYears;

    const allowedRoles = ['RECORDER', 'HARVEST_LEAD', 'TEA_MASTER'];
    if (!name || !role) {
      const response: ApiResponse<null> = { success: false, error: 'name and role are required' };
      return res.status(400).json(response);
    }
    if (!allowedRoles.includes(role)) {
      const response: ApiResponse<null> = { success: false, error: 'invalid role' };
      return res.status(400).json(response);
    }

    let avatarUrl: string | undefined = undefined;
    if (req.file && req.file.buffer) {
      try {
        avatarUrl = await cosService.uploadAvatar(req.file.buffer, req.file.originalname, role);
      } catch (err) {
        console.error('avatar upload failed', err);
        const response: ApiResponse<null> = { success: false, error: 'avatar upload failed' };
        return res.status(500).json(response);
      }
    }

    const data: any = {
      name,
      role,
      avatar: avatarUrl,
    };
    // parse experienceYears strictly
    let experienceYears: number | null = null;
    if (experienceYearsRaw !== undefined && experienceYearsRaw !== null && experienceYearsRaw !== '') {
      const parsed = parseInt(String(experienceYearsRaw), 10);
      if (Number.isNaN(parsed)) {
        const response: ApiResponse<null> = { success: false, error: 'experienceYears must be an integer' };
        return res.status(400).json(response);
      }
      experienceYears = parsed;
    }
    if (role === 'TEA_MASTER') {
      data.experienceYears = experienceYears;
    } else {
      data.experienceYears = null;
    }
    const personnel = await prisma.personnel.create({ data });

    const response: ApiResponse<typeof personnel> = { success: true, data: personnel };
    res.status(201).json(response);
  } catch (error) {
    console.error('create personnel failed', error);
    const response: ApiResponse<null> = { success: false, error: '创建失败' };
    res.status(500).json(response);
  }
});

// GET /api/personnel
router.get('/', async (req: Request, res: Response) => {
  try {
    const roleQuery = (req.query.role as string | undefined)?.toUpperCase();
    const whereClause = roleQuery ? { role: roleQuery } : undefined;
    const list = await prisma.personnel.findMany({ where: whereClause as any, orderBy: { createdAt: 'desc' } });
    const response: ApiResponse<typeof list> = { success: true, data: list };
    res.json(response);
  } catch (error) {
    console.error('get personnel failed', error);
    const response: ApiResponse<null> = { success: false, error: '获取失败' };
    res.status(500).json(response);
  }
});

// DELETE /api/personnel/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    await prisma.personnel.delete({ where: { id } });
    const response: ApiResponse<null> = { success: true, message: '删除成功' };
    res.json(response);
  } catch (error) {
    console.error('delete personnel failed', error);
    const response: ApiResponse<null> = { success: false, error: '删除失败' };
    res.status(500).json(response);
  }
});

// PUT /api/personnel/:id
router.put('/:id', upload.single('avatar'), async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { name, role } = req.body;

    const existing = await prisma.personnel.findUnique({ where: { id } });
    if (!existing) {
      const response: ApiResponse<null> = { success: false, error: '人员不存在' };
      return res.status(404).json(response);
    }

    let avatarUrl = existing.avatar;
    if (req.file && req.file.buffer) {
      try {
        avatarUrl = await cosService.uploadAvatar(req.file.buffer, req.file.originalname, role || existing.role);
      } catch (err) {
        console.error('avatar upload failed', err);
        const response: ApiResponse<null> = { success: false, error: 'avatar upload failed' };
        return res.status(500).json(response);
      }
    }

    const data: any = {
      name: name ?? existing.name,
      role: role ?? existing.role,
      avatar: avatarUrl,
    };
  // parse experienceYears strictly
  const experienceYearsRaw = req.body.experienceYears;
  let experienceYears: number | null = null;
  if (experienceYearsRaw !== undefined && experienceYearsRaw !== null && experienceYearsRaw !== '') {
    const parsed = parseInt(String(experienceYearsRaw), 10);
    if (Number.isNaN(parsed)) {
      return res.status(400).json({ success: false, error: 'experienceYears must be an integer' });
    }
    experienceYears = parsed;
  }
  if (data.role === 'TEA_MASTER') {
    data.experienceYears = experienceYears;
  } else {
    data.experienceYears = null;
  }

    const updated = await prisma.personnel.update({ where: { id }, data });
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('update personnel failed', error);
    res.status(500).json({ success: false, error: '更新失败' });
  }
});

export default router;


