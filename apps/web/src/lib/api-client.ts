import { ApiResponse, Plot, TeaCategory, SiteAsset, FooterConfig, CreatePlotInput, UpdatePlotInput, UpdateFooterConfigInput } from '@azctea/shared';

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
  /**
   * Get single plot
   */
  async getPlot(id: string): Promise<Plot | null> {
    try {
      const res = await fetch(`${this.baseUrl}/plots/${id}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const json = await res.json();
      if (!json.success || !json.data) return null;
      return json.data as Plot;
    } catch (e) {
      console.error('getPlot error', e);
      return null;
    }
  }

  /**
   * Create plot (images: string[] as URLs)
   */
  async createPlot(payload: CreatePlotInput) {
    try {
      const res = await fetch(`${this.baseUrl}/plots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) return null;
      return json.data;
    } catch (e) {
      console.error('createPlot error', e);
      return null;
    }
  }

  /**
   * Update plot
   */
  async updatePlot(id: string, payload: UpdatePlotInput) {
    try {
      const res = await fetch(`${this.baseUrl}/plots/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) return null;
      return json.data;
    } catch (e) {
      console.error('updatePlot error', e);
      return null;
    }
  }

  /**
   * Delete plot
   */
  async deletePlot(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/plots/${id}`, { method: 'DELETE' });
      const json = await res.json();
      return res.ok && json.success;
    } catch (e) {
      console.error('deletePlot error', e);
      return false;
    }
  }

  /**
   * Upload plot image (multipart)
   */
  async uploadPlotImage(file: File): Promise<string | null> {
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/plots/upload`, { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) return null;
      return json.data as string;
    } catch (e) {
      console.error('uploadPlotImage error', e);
      return null;
    }
  }
  /**
   * 获取所有人员（Personnel）
   */
  async getPersonnel(): Promise<Array<{ id: number; name: string; role: string; avatar?: string }>> {
    try {
      const res = await fetch(`${this.baseUrl}/personnel`, { cache: 'no-store' });
      if (!res.ok) return [];
      const result = await res.json();
      if (!result.success || !result.data) return [];
      return result.data as Array<{ id: number; name: string; role: string; avatar?: string }>;
    } catch (e) {
      console.error('获取人员列表失败', e);
      return [];
    }
  }

  /**
   * 创建人员，支持 multipart/form-data（包含 avatar 文件）
   */
  async createPersonnel(formData: FormData): Promise<{ id: number; name: string; role: string; avatar?: string } | null> {
    try {
      const res = await fetch(`${this.baseUrl}/personnel`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('创建人员失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('上传并创建人员失败', e);
      return null;
    }
  }

  /**
   * 更新人员（支持 multipart/form-data）
   */
  async updatePersonnel(id: number, formData: FormData): Promise<{ id: number; name: string; role: string; avatar?: string } | null> {
    try {
      const res = await fetch(`${this.baseUrl}/personnel/${id}`, {
        method: 'PUT',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('更新人员失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('更新人员失败', e);
      return null;
    }
  }

  /**
   * 删除人员
   */
  async deletePersonnel(id: number): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/personnel/${id}`, { method: 'DELETE' });
      const json = await res.json();
      return res.ok && json.success;
    } catch (e) {
      console.error('删除人员失败', e);
      return false;
    }
  }

  /**
   * 获取所有茶叶品类
   */
  async getCategories(): Promise<TeaCategory[]> {
    try {
      const response = await fetch(`${this.baseUrl}/categories`, {
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取茶叶品类失败:', response.status, response.statusText);
        return [];
      }

      const result: ApiResponse<TeaCategory[]> = await response.json();

      if (!result.success || !result.data) {
        console.warn('API 返回失败:', result.error);
        return [];
      }

      return result.data;
    } catch (error) {
      console.error('获取茶叶品类时发生网络错误:', error);
      return [];
    }
  }

  /**
   * 创建茶叶品类
   */
  async createCategory(data: Partial<TeaCategory>): Promise<TeaCategory | null> {
    try {
      const res = await fetch(`${this.baseUrl}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('创建茶叶品类失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('创建茶叶品类失败', e);
      return null;
    }
  }

  /**
   * 更新茶叶品类
   */
  async updateCategory(id: string, data: Partial<TeaCategory>): Promise<TeaCategory | null> {
    try {
      const res = await fetch(`${this.baseUrl}/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('更新茶叶品类失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('更新茶叶品类失败', e);
      return null;
    }
  }

  /**
   * 删除茶叶品类
   */
  async deleteCategory(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/categories/${id}`, { method: 'DELETE' });
      const json = await res.json();
      return res.ok && json.success;
    } catch (e) {
      console.error('删除茶叶品类失败', e);
      return false;
    }
  }

  /**
   * 上传茶叶品类封面图片
   */
  async uploadCategoryImage(file: File): Promise<string | null> {
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/categories/upload`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('上传茶叶品类图片失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('上传茶叶品类图片失败', e);
      return null;
    }
  }

  /**
   * 获取所有网站资源
   */
  async getAssets(): Promise<SiteAsset[]> {
    try {
      const response = await fetch(`${this.baseUrl}/assets`, {
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取网站资源失败:', response.status, response.statusText);
        return [];
      }

      const result: ApiResponse<SiteAsset[]> = await response.json();

      if (!result.success || !result.data) {
        console.warn('API 返回失败:', result.error);
        return [];
      }

      return result.data;
    } catch (error) {
      console.error('获取网站资源时发生网络错误:', error);
      return [];
    }
  }

  /**
   * 创建网站资源
   */
  async createAsset(data: Partial<SiteAsset>): Promise<SiteAsset | null> {
    try {
      const res = await fetch(`${this.baseUrl}/assets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('创建网站资源失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('创建网站资源失败', e);
      return null;
    }
  }

  /**
   * 更新网站资源 (基于 key)
   */
  async updateAsset(key: string, data: Partial<SiteAsset>): Promise<SiteAsset | null> {
    try {
      const res = await fetch(`${this.baseUrl}/assets/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('更新网站资源失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('更新网站资源失败', e);
      return null;
    }
  }

  /**
   * 删除网站资源 (基于 key)
   */
  async deleteAsset(key: string): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/assets/${key}`, { method: 'DELETE' });
      const json = await res.json();
      return res.ok && json.success;
    } catch (e) {
      console.error('删除网站资源失败', e);
      return false;
    }
  }

  /**
   * 上传网站资源图片
   */
  async uploadAssetImage(file: File): Promise<string | null> {
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/assets/upload`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('上传网站资源图片失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('上传网站资源图片失败', e);
      return null;
    }
  }

  /**
   * 获取页脚配置
   */
  async getFooterConfig(queryParams: string = ''): Promise<FooterConfig | null> {
    try {
      const response = await fetch(`${this.baseUrl}/footer${queryParams}`, {
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取页脚配置失败:', response.status, response.statusText);
        return null;
      }

      const result: ApiResponse<FooterConfig> = await response.json();

      if (!result.success || !result.data) {
        console.warn('API 返回失败:', result.error);
        return null;
      }

      return result.data;
    } catch (error) {
      console.error('获取页脚配置时发生网络错误:', error);
      return null;
    }
  }

  /**
   * 更新页脚配置
   */
  async updateFooterConfig(data: UpdateFooterConfigInput): Promise<FooterConfig | null> {
    try {
      const res = await fetch(`${this.baseUrl}/footer`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('更新页脚配置失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('更新页脚配置失败', e);
      return null;
    }
  }

  /**
   * 上传页脚二维码
   */
  async uploadFooterQRCode(file: File): Promise<string | null> {
    try {
      const fd = new FormData();
      fd.append('qrCode', file);
      const res = await fetch(`${this.baseUrl}/footer/upload`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('上传页脚二维码失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('上传页脚二维码失败', e);
      return null;
    }
  }
}

// 创建全局 API 客户端实例
const API_BASE_URL = 'http://localhost:4000/api';
export const apiClient = new ApiClient(API_BASE_URL);

// 导出便捷方法
export const getPlots = () => apiClient.getPlots();
