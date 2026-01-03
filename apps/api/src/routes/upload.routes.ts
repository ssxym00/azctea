import { Router, Request, Response } from 'express';
import multer from 'multer';
import { ApiResponse } from '@azctea/shared';
import { uploadFile } from '../services/cos.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * POST /api/upload - 通用文件上传接口
 * 支持通过type查询参数指定上传类型和目录
 */
router.post('/', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file || !req.file.buffer) {
      const response: ApiResponse<null> = {
        success: false,
        error: '没有上传文件',
      };
      return res.status(400).json(response);
    }

    const type = req.query.type as string;
    let uploadPath = 'azctea/misc'; // 默认路径

    // 根据type参数映射到对应的上传路径
    if (type === 'footer-logo') {
      uploadPath = 'azctea/落地页管理/页脚管理/logo图标';
    } else if (type === 'footer-social') {
      uploadPath = 'azctea/落地页管理/页脚管理/社媒图标';
    } else if (type === 'plot') {
      uploadPath = 'azctea/地块管理/地块影像';
    } else if (type === 'category-cover') {
      uploadPath = 'azctea/茶叶品类管理/品类封面图片';
    } else if (type === 'category-icon') {
      uploadPath = 'azctea/茶叶品类管理/品类图标';
    } else if (type === 'hero-bg') {
      uploadPath = 'azctea/首屏管理/背景图片';
    } else if (type === 'personnel-avatar') {
      uploadPath = 'azctea/人员管理/头像图片';
    } else if (type === 'asset') {
      uploadPath = 'azctea/落地页管理/背景图设置';
    }

    // 上传文件到COS
    const url = await uploadFile(req.file.buffer, uploadPath, req.file.originalname);

    if (!url) {
      const response: ApiResponse<null> = {
        success: false,
        error: '文件上传失败',
      };
      return res.status(500).json(response);
    }

    const response: ApiResponse<{ url: string }> = {
      success: true,
      data: { url },
      message: '文件上传成功',
    };

    res.json(response);
  } catch (error) {
    console.error('文件上传错误:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '文件上传失败，请重试',
    };
    res.status(500).json(response);
  }
});

export default router;
