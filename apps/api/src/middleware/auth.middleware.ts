import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ApiResponse } from '@azctea/shared';

// JWT 密钥 (在生产环境中应该从环境变量获取)
const JWT_SECRET = process.env.JWT_SECRET || 'azctea-admin-secret-key-2024';

/**
 * JWT 认证中间件
 */
export const authenticateToken = async (req: Request, res: Response, next: Function) => {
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
