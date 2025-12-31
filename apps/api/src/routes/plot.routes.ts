import { Router, Request, Response } from 'express';
import multer from 'multer';
import cosService from '../services/cos.service';
import { PlotService } from '../services/plot.service';
import { ApiResponse, CreatePlotInput, UpdatePlotInput } from '@azctea/shared';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * 获取所有地块
 * GET /api/plots
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const plots = await PlotService.findAll();

    const response: ApiResponse<typeof plots> = {
      success: true,
      data: plots,
    };

    res.json(response);
  } catch (error) {
    console.error('获取地块列表失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取地块列表失败',
    };
    res.status(500).json(response);
  }
});

/**
 * 获取地块详情
 * GET /api/plots/:id
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const plot = await PlotService.findByIdWithStats(id);

    if (!plot) {
      const response: ApiResponse<null> = {
        success: false,
        error: '地块不存在',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<typeof plot> = {
      success: true,
      data: plot,
    };

    res.json(response);
  } catch (error) {
    console.error('获取地块详情失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '获取地块详情失败',
    };
    res.status(500).json(response);
  }
});

/**
 * 创建新地块
 * POST /api/plots
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const data: CreatePlotInput = req.body;

    // 基础验证：只要求名称，其他属性为可选
    if (!data.name) {
      const response: ApiResponse<null> = {
        success: false,
        error: '缺少名称字段',
      };
      return res.status(400).json(response);
    }

    const plot = await PlotService.create(data);

    const response: ApiResponse<typeof plot> = {
      success: true,
      data: plot,
      message: '地块创建成功',
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('创建地块失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '创建地块失败',
    };
    res.status(500).json(response);
  }
});

/**
 * 更新地块
 * PUT /api/plots/:id
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data: UpdatePlotInput = req.body;

    // 检查地块是否存在
    const existingPlot = await PlotService.findById(id);
    if (!existingPlot) {
      const response: ApiResponse<null> = {
        success: false,
        error: '地块不存在',
      };
      return res.status(404).json(response);
    }

    const plot = await PlotService.update(id, data);

    const response: ApiResponse<typeof plot> = {
      success: true,
      data: plot,
      message: '地块更新成功',
    };

    res.json(response);
  } catch (error) {
    console.error('更新地块失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '更新地块失败',
    };
    res.status(500).json(response);
  }
});

/**
 * 删除地块
 * DELETE /api/plots/:id
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 检查地块是否存在
    const existingPlot = await PlotService.findById(id);
    if (!existingPlot) {
      const response: ApiResponse<null> = {
        success: false,
        error: '地块不存在',
      };
      return res.status(404).json(response);
    }

    const plot = await PlotService.delete(id);

    const response: ApiResponse<typeof plot> = {
      success: true,
      data: plot,
      message: '地块删除成功',
    };

    res.json(response);
  } catch (error) {
    console.error('删除地块失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '删除地块失败',
    };
    res.status(500).json(response);
  }
});

export default router;

/**
 * Upload plot image
 * POST /api/plots/upload
 * body: form-data file 'image', folder (optional)
 */
router.post('/upload', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: 'no file' });
    }

    // Use provided folder or default to carousel images
    const folderPath = (req.body.folder as string) || 'azctea/落地页管理/地块信息/地块轮播图';
    const url = await cosService.uploadFile(req.file.buffer, folderPath, req.file.originalname);
    return res.json({ success: true, data: url });
  } catch (err) {
    console.error('upload plot image failed', err);
    return res.status(500).json({ success: false, error: 'upload failed' });
  }
});
