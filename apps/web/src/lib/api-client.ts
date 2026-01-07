import { ApiResponse, Plot, TeaCategory, SiteAsset, FooterConfig, HeroConfig, CreatePlotInput, UpdatePlotInput, UpdateFooterConfigInput, UpdateHeroConfigInput, CreateHeroConfigInput } from '@azctea/shared';

/**
 * 获取cookie值的辅助函数
 */
const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
};

/**
 * 获取认证token
 */
const getAuthToken = (): string | null => {
  return getCookie('admin-token');
};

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
   * 获取首屏配置
   */
  async getHeroConfig(queryParams: string = ''): Promise<HeroConfig | null> {
    try {
      const response = await fetch(`${this.baseUrl}/hero${queryParams}`, {
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取首屏配置失败:', response.status, response.statusText);
        return null;
      }

      const result: ApiResponse<HeroConfig> = await response.json();

      if (!result.success || !result.data) {
        console.warn('API 返回失败:', result.error);
        return null;
      }

      return result.data;
    } catch (error) {
      console.error('获取首屏配置时发生网络错误:', error);
      return null;
    }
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
  async uploadPlotImage(file: File, folder?: string): Promise<string | null> {
    try {
      const fd = new FormData();
      fd.append('image', file);
      if (folder) {
        fd.append('folder', folder);
      }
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
  async getPersonnel(role?: string): Promise<Array<{ id: number; name: string; role: 'RECORDER' | 'HARVEST_LEAD' | 'TEA_MASTER'; avatar?: string; experienceYears?: number | null }>> {
    try {
      const url = role ? `${this.baseUrl}/personnel?role=${encodeURIComponent(role)}` : `${this.baseUrl}/personnel`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return [];
      const result = await res.json();
      if (!result.success || !result.data) return [];
      return result.data as Array<{ id: number; name: string; role: 'RECORDER' | 'HARVEST_LEAD' | 'TEA_MASTER'; avatar?: string; experienceYears?: number | null }>;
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

  async deleteFileByUrl(fileUrl: string): Promise<boolean> {
    try {
      // 使用查询参数而不是JSON body
      const params = new URLSearchParams({ url: fileUrl });
      const res = await fetch(`${this.baseUrl}/assets/delete-file?${params.toString()}`, {
        method: 'DELETE',
        headers: {
          ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}),
        },
      });

      if (!res.ok) {
        console.warn(`[API] Delete failed: ${res.statusText}`);
        return false;
      }

      const json = await res.json();
      return json.success === true;
    } catch (error) {
      console.error('[API] Delete error:', error);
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
   * 上传首屏背景图片
   */
  /**
   * 获取所有首屏配置
   */
  async getAllHeroConfigs(): Promise<HeroConfig[]> {
    const token = getAuthToken();
    const res = await fetch(`${this.baseUrl}/hero`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('获取首屏配置列表失败', json);
      return [];
    }
    return json.data || [];
  }

  /**
   * 获取单个首屏配置
   */
  async getHeroConfigById(id: string): Promise<HeroConfig | null> {
    const token = getAuthToken();
    const res = await fetch(`${this.baseUrl}/hero/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('获取首屏配置失败', json);
      return null;
    }
    return json.data;
  }

  /**
   * 获取激活状态的首屏配置（用于公共页面）
   */
  async getActiveHeroConfig(queryParams: string = ''): Promise<HeroConfig | null> {
    try {
      const response = await fetch(`${this.baseUrl}/hero/active${queryParams}`, {
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.warn('获取激活首屏配置失败:', response.status, response.statusText);
        return null;
      }

      const result: ApiResponse<HeroConfig | null> = await response.json();

      if (!result.success) {
        console.warn('API 返回失败:', result.error);
        return null;
      }

      return result.data || null;
    } catch (error) {
      console.error('获取激活首屏配置时发生网络错误:', error);
      return null;
    }
  }

  /**
   * 创建首屏配置
   */
  async createHeroConfig(data: CreateHeroConfigInput): Promise<HeroConfig | null> {
    try {
      const token = getAuthToken();
      const res = await fetch(`${this.baseUrl}/hero`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('创建首屏配置失败', json);
        return null;
      }
      return json.data;
    } catch (error) {
      console.error('创建首屏配置时发生网络错误:', error);
      return null;
    }
  }

  /**
   * 更新首屏配置
   */
  async updateHeroConfig(id: string, data: UpdateHeroConfigInput): Promise<HeroConfig | null> {
    try {
      const token = getAuthToken();
      const res = await fetch(`${this.baseUrl}/hero/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('更新首屏配置失败', json);
        return null;
      }
      return json.data;
    } catch (error) {
      console.error('更新首屏配置时发生网络错误:', error);
      return null;
    }
  }

  /**
   * 删除首屏配置
   */
  async deleteHeroConfig(id: string): Promise<boolean> {
    try {
      const token = getAuthToken();
      const res = await fetch(`${this.baseUrl}/hero/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('删除首屏配置失败', json);
        return false;
      }
      return true;
    } catch (error) {
      console.error('删除首屏配置时发生网络错误:', error);
      return false;
    }
  }

  /**
   * 切换首屏配置激活状态
   */
  async toggleHeroConfigStatus(id: string): Promise<HeroConfig | null> {
    try {
      const token = getAuthToken();
      const res = await fetch(`${this.baseUrl}/hero/${id}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('切换首屏配置状态失败', json);
        return null;
      }
      return json.data;
    } catch (error) {
      console.error('切换首屏配置状态时发生网络错误:', error);
      return null;
    }
  }

  async uploadHeroBackgroundImage(file: File): Promise<string | null> {
    try {
      const token = getAuthToken();
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/hero/upload`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('上传首屏背景图片失败', json);
        return null;
      }
      return json.data.imageUrl;
    } catch (e) {
      console.error('uploadHeroBackgroundImage error', e);
      return null;
    }
  }

  async uploadCategoryIcon(file: File): Promise<string | null> {
    try {
      const token = getAuthToken();
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/categories/upload?type=icon`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('上传品类图标失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('uploadCategoryIcon error', e);
      return null;
    }
  }

  async uploadCategoryCover(file: File): Promise<string | null> {
    try {
      const token = getAuthToken();
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/categories/upload?type=cover`, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn('上传品类封面失败', json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error('uploadCategoryCover error', e);
      return null;
    }
  }

  /**
   * 更新页脚配置
   */
  async updateFooterConfig(data: UpdateFooterConfigInput): Promise<FooterConfig | null> {
    try {
      const res = await fetch(`${this.baseUrl}/footer`, {
        method: 'POST',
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
   * 通用文件上传方法
   */
  async uploadFile(file: File, type: string): Promise<string | null> {
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${this.baseUrl}/footer/upload?type=${type}`, {
        method: 'POST',
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        console.warn(`上传文件失败 (${type})`, json);
        return null;
      }
      return json.data;
    } catch (e) {
      console.error(`上传文件失败 (${type})`, e);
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
export const getCategories = () => apiClient.getCategories();
export const getAssets = () => apiClient.getAssets();
export const getFooterConfig = (queryParams?: string) => apiClient.getFooterConfig(queryParams);
export const getHeroConfig = (queryParams?: string) => apiClient.getHeroConfig(queryParams);
export const uploadHeroBackgroundImage = (file: File) => apiClient.uploadHeroBackgroundImage(file);
export const uploadCategoryIcon = (file: File) => apiClient.uploadCategoryIcon(file);
export const uploadCategoryCover = (file: File) => apiClient.uploadCategoryCover(file);

// 天气模板相关方法
export const getWeatherTemplates = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/weather-templates`, { cache: 'no-store' });
    if (!res.ok) return [];
    const result = await res.json();
    if (!result.success || !result.data) return [];
    return result.data as Array<{ id: string; name: string; iconUrl: string; sortOrder: number; isActive: boolean; createdAt: string; updatedAt: string }>;
  } catch (e) {
    console.error('获取天气模板列表失败', e);
    return [];
  }
};

export const createWeatherTemplate = async (formData: FormData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/weather-templates`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('创建天气模板失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('上传并创建天气模板失败', e);
    return null;
  }
};

export const updateWeatherTemplate = async (id: string, formData: FormData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/weather-templates/${id}`, {
      method: 'PUT',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('更新天气模板失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('更新天气模板失败', e);
    return null;
  }
};

export const deleteWeatherTemplate = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/weather-templates/${id}`, { method: 'DELETE' });
    const json = await res.json();
    return res.ok && json.success;
  } catch (e) {
    console.error('删除天气模板失败', e);
    return false;
  }
};

// Personnel templates (for recorder dropdown / avatar)
export const getPersonnelTemplates = async () => {
  try {
    // Prefer server-side filtered request
    let data = await apiClient.getPersonnel('RECORDER');
    // Fallback: if server returns empty (older deployments), fetch all and filter locally
    if (!data || data.length === 0) {
      const all = await apiClient.getPersonnel();
      data = (all || []).filter((p: any) => {
        const roleVal = (p.role || '').toString().toUpperCase();
        return roleVal === 'RECORDER';
      });
    }
    // Map to template shape expected by frontend components
    return (data || []).map((p: any) => ({
      id: String(p.id),
      name: p.name,
      avatarUrl: p.avatar || p.avatarUrl || null,
    }));
  } catch (e) {
    console.error('getPersonnelTemplates failed', e);
    return [];
  }
};

// 等级模板相关方法
export const getGradeTemplates = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/grade-templates`, { cache: 'no-store' });
    if (!res.ok) return [];
    const result = await res.json();
    if (!result.success || !result.data) return [];
    return result.data as Array<{ id: string; name: string; iconUrl: string; sortOrder: number; isActive: boolean; createdAt: string; updatedAt: string }>;
  } catch (e) {
    console.error('获取等级模板列表失败', e);
    return [];
  }
};

export const createGradeTemplate = async (formData: FormData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/grade-templates`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('创建等级模板失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('上传并创建等级模板失败', e);
    return null;
  }
};

export const updateGradeTemplate = async (id: string, formData: FormData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/grade-templates/${id}`, {
      method: 'PUT',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('更新等级模板失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('更新等级模板失败', e);
    return null;
  }
};

export const deleteGradeTemplate = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/grade-templates/${id}`, { method: 'DELETE' });
    const json = await res.json();
    return res.ok && json.success;
  } catch (e) {
    console.error('删除等级模板失败', e);
    return false;
  }
};

// 制作步骤模板相关方法
export const getProductionStepTemplates = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/production-step-templates`, { cache: 'no-store' });
    if (!res.ok) return [];
    const result = await res.json();
    if (!result.success || !result.data) return [];
    return result.data as Array<{
      id: string;
      name: string;
      sortOrder: number;
      manualPurpose?: string;
      manualOperation?: string;
      manualSensory?: string;
      manualValue?: string;
      modernPurpose?: string;
      modernOperation?: string;
      modernSensory?: string;
      modernValue?: string;
      createdAt: string;
      updatedAt: string;
    }>;
  } catch (e) {
    console.error('获取制作步骤模板列表失败', e);
    return [];
  }
};

export const createProductionStepTemplate = async (data: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/production-step-templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('创建制作步骤模板失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('创建制作步骤模板失败', e);
    return null;
  }
};

export const updateProductionStepTemplate = async (id: string, data: any) => {
  try {
    const res = await fetch(`${API_BASE_URL}/production-step-templates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('更新制作步骤模板失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('更新制作步骤模板失败', e);
    return null;
  }
};

export const deleteProductionStepTemplate = async (id: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/production-step-templates/${id}`, { method: 'DELETE' });
    const json = await res.json();
    return res.ok && json.success;
  } catch (e) {
    console.error('删除制作步骤模板失败', e);
    return false;
  }
};

// 生长记录相关方法
export const getGrowthRecordByDate = async (date: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/growth-records/date/${date}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const result = await res.json();
    if (!result.success) return null;
    return result.data;
  } catch (e) {
    console.error('获取生长记录失败', e);
    return null;
  }
};

export const getGrowthRecords = async (month?: string) => {
  try {
    const url = month
      ? `${API_BASE_URL}/growth-records?month=${month}`
      : `${API_BASE_URL}/growth-records`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const result = await res.json();
    if (!result.success || !result.data) return [];
    return result.data;
  } catch (e) {
    console.error('获取生长记录列表失败', e);
    return [];
  }
};

export const upsertGrowthRecord = async (formData: FormData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/growth-records`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      console.warn('创建/更新生长记录失败', json);
      return null;
    }
    return json.data;
  } catch (e) {
    console.error('创建/更新生长记录失败', e);
    return null;
  }
};

export const getGrowthStats = async (month: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/growth-records/stats/${month}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const result = await res.json();
    if (!result.success) return null;
    return result.data;
  } catch (e) {
    console.error('获取生长统计失败', e);
    return null;
  }
};

export const getGrowthCalendarData = async (month: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/growth-records/calendar/${month}`, { cache: 'no-store' });
    if (!res.ok) return {};
    const result = await res.json();
    if (!result.success) return {};
    return result.data || {};
  } catch (e) {
    console.error('获取生长日历数据失败', e);
    return {};
  }
};

export const deleteGrowthRecord = async (date: string) => {
  try {
    const res = await fetch(`${API_BASE_URL}/growth-records/${date}`, { method: 'DELETE' });
    const json = await res.json();
    return res.ok && json.success;
  } catch (e) {
    console.error('删除生长记录失败', e);
    return false;
  }
};

// 获取所有地块（用于生长记录的地块选择）
export const getLandingPlots = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/plots`, { cache: 'no-store' });
    if (!res.ok) return [];
    const result = await res.json();
    if (!result.success || !result.data) return [];

    // Return plots data
    return result.data;
  } catch (e) {
    console.error('获取地块列表失败', e);
    return [];
  }
};

// 新增的hero管理方法
export const getAllHeroConfigs = () => apiClient.getAllHeroConfigs();
export const getHeroConfigById = (id: string) => apiClient.getHeroConfigById(id);
export const getActiveHeroConfig = (queryParams?: string) => apiClient.getActiveHeroConfig(queryParams);
export const createHeroConfig = (data: CreateHeroConfigInput) => apiClient.createHeroConfig(data);
export const updateHeroConfigById = (id: string, data: UpdateHeroConfigInput) => apiClient.updateHeroConfig(id, data);
export const deleteHeroConfig = (id: string) => apiClient.deleteHeroConfig(id);
export const toggleHeroConfigStatus = (id: string) => apiClient.toggleHeroConfigStatus(id);
