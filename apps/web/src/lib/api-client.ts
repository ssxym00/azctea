import { ApiResponse, Plot } from '@azctea/shared';

/**
 * API 客户端封装
 * 提供类型安全的 API 调用方法
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /**
   * 获取所有地块信息
   * @returns Promise<Plot[]> - 地块数组，失败时返回空数组
   */
  async getPlots(): Promise<Plot[]> {
    try {
      const response = await fetch(`${this.baseUrl}/plots`, {
        cache: 'no-store', // 开发阶段禁用缓存
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取地块信息失败:', response.status, response.statusText);
        return [];
      }

      const result: ApiResponse<Plot[]> = await response.json();

      if (!result.success || !result.data) {
        console.warn('API 返回失败:', result.error);
        return [];
      }

      return result.data;
    } catch (error) {
      console.error('获取地块信息时发生网络错误:', error);
      // Graceful Degradation: 返回空数组而不是抛出错误
      return [];
    }
  }
}

// 创建全局 API 客户端实例
const API_BASE_URL = 'http://localhost:4000/api';
export const apiClient = new ApiClient(API_BASE_URL);

// 导出便捷方法
export const getPlots = () => apiClient.getPlots();
