import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { ApiResponse } from '@azctea/shared';

// 扩展 Request 类型以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        id?: number; // 可选的 id 属性作为备用
        username: string;
        role: string;
      };
    }
  }
}

const router = Router();

// JWT 密钥 (在生产环境中应该从环境变量获取)
const JWT_SECRET = process.env.JWT_SECRET || 'azctea-admin-secret-key-2024';

// JWT 认证中间件
const authenticateToken = async (req: Request, res: Response, next: Function) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    const response: ApiResponse<null> = {
      success: false,
      error: '未提供访问令牌',
    };
    return res.status(401).json(response);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; username: string; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: '无效的访问令牌',
    };
    return res.status(403).json(response);
  }
};

/**
 * 管理员登录
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    // 验证输入
    if (!username || !password) {
      const response: ApiResponse<null> = {
        success: false,
        error: '账号和密码不能为空',
      };
      return res.status(400).json(response);
    }

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      const response: ApiResponse<null> = {
        success: false,
        error: '用户名或密码错误',
      };
      return res.status(401).json(response);
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      const response: ApiResponse<null> = {
        success: false,
        error: '用户名或密码错误',
      };
      return res.status(401).json(response);
    }

    // 验证是否为管理员
    if (user.role !== 'ADMIN') {
      const response: ApiResponse<null> = {
        success: false,
        error: '无管理员权限',
      };
      return res.status(403).json(response);
    }

    // 生成 JWT Token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 返回用户信息和 Token
    const response: ApiResponse<{
      user: {
        id: number;
        username: string;
        role: string;
      };
      token: string;
    }> = {
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
        },
        token,
      },
      message: '登录成功',
    };

    res.json(response);
  } catch (error) {
    console.error('登录失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '登录失败，请稍后重试',
    };
    res.status(500).json(response);
  }
});

/**
 * 修改密码
 * POST /api/auth/change-password
 * 需要认证
 */
router.post('/change-password', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;

    // 安全提取用户ID，支持 id 和 userId 两种属性
    const userId = req.user?.userId || req.user?.id;

    // DEBUG: 添加调试日志
    console.log('[ChangePassword] Request User:', req.user);
    console.log('[ChangePassword] ID being queried:', userId);
    console.log('[ChangePassword] ID type:', typeof userId);
    console.log('[ChangePassword] Fallback check - userId from req.user?.userId:', req.user?.userId);
    console.log('[ChangePassword] Fallback check - userId from req.user?.id:', req.user?.id);

    // 验证用户ID是否存在且为有效数字
    if (!userId || typeof userId !== 'number' || userId <= 0) {
      console.log('[ChangePassword] Invalid userId:', userId);
      const response: ApiResponse<null> = {
        success: false,
        error: '无效的用户身份信息',
      };
      return res.status(401).json(response);
    }

    // 验证输入
    if (!oldPassword || !newPassword) {
      const response: ApiResponse<null> = {
        success: false,
        error: '原密码和新密码不能为空',
      };
      return res.status(400).json(response);
    }

    if (newPassword.length < 6) {
      const response: ApiResponse<null> = {
        success: false,
        error: '新密码长度至少为6位',
      };
      return res.status(400).json(response);
    }

    // 获取当前用户信息
    console.log('[ChangePassword] About to query user with ID:', userId);
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    console.log('[ChangePassword] User found:', user ? 'YES' : 'NO');
    console.log('[ChangePassword] User details:', user ? { id: user.id, username: user.username, role: user.role } : null);

    if (!user) {
      const response: ApiResponse<null> = {
        success: false,
        error: '用户不存在',
      };
      return res.status(404).json(response);
    }

    // 验证原密码
    const isValidOldPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidOldPassword) {
      const response: ApiResponse<null> = {
        success: false,
        error: '原密码错误',
      };
      return res.status(400).json(response);
    }

    // 加密新密码
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    const response: ApiResponse<null> = {
      success: true,
      message: '密码修改成功',
    };

    res.json(response);
  } catch (error) {
    console.error('修改密码失败:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: '修改密码失败，请稍后重试',
    };
    res.status(500).json(response);
  }
});

export default router;
