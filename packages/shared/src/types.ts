// 共享类型定义

// 用户相关
export interface User {
  id: number;
  email: string;
  password: string;
  role: 'ADMIN' | 'USER';
  createdAt: Date;
}

// 地块相关
export interface Plot {
  id: string;
  name: string;
  images: string[];
  properties?: Array<{ icon: string; label: string; value: string; subValue: string }>;
  status: string;
  // 新增：页面展示设置字段
  title?: string;        // 页面主标题
  subtitle?: string;     // 页面副标题
  description?: string;  // 地块名称下方的描述文本
}

// 茶叶品类相关
export interface TeaCategory {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  harvestPeriod: string;
  yieldPercentage: number;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

// 网站资源相关 (背景图等全局资源)
export interface SiteAsset {
  id: string;
  key: string;
  name: string;
  imageUrl?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSiteAssetInput {
  key: string;
  name: string;
  imageUrl?: string;
  description?: string;
}

export interface UpdateSiteAssetInput extends Partial<CreateSiteAssetInput> {}

// 页脚配置相关
export interface FooterConfig {
  id: string;
  copyright?: string;
  icpNumber?: string;
  policeIcp?: string;
  phone?: string;
  email?: string;
  address?: string;
  qrCodeUrl?: string;
  updatedAt?: string;
}

export interface UpdateFooterConfigInput extends Partial<Omit<FooterConfig, 'id' | 'updatedAt'>> {}

// 首屏配置相关
export interface HeroConfig {
  id: string;
  name: string;
  brandName: string;
  title: string;
  subtitle?: string;
  backgroundImageUrl?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateHeroConfigInput {
  name: string;
  brandName?: string;
  title: string;
  subtitle?: string;
  backgroundImageUrl?: string;
  status?: string;
}

export interface UpdateHeroConfigInput extends Partial<Omit<HeroConfig, 'id' | 'createdAt' | 'updatedAt'>> {}

// 采摘记录相关
export interface HarvestRecord {
  id: string;
  date: Date;
  weight: number;
  images: string[];
  weather?: string;
  workers?: string;
  plotId: string;
  batchId?: string;
}

// 批次相关
export interface Batch {
  id: string;
  batchNo: string;
  category: string;
  craftType: string;
  status: string;
}

// 工艺节点相关
export interface ProcessStep {
  id: string;
  name: string;
  description?: string;
  images: string[];
  time: Date;
  batchId: string;
}

// 生长日记相关
export interface GrowthJournal {
  id: string;
  date: Date;
  type: 'DAILY_LOG' | 'MONTHLY_SUMMARY';
  content: string;
  images: string[];
  temperature?: number;
  humidity?: number;
  plotId: string;
}

// 认养记录相关
export interface Adoption {
  id: string;
  type: 'PERSONAL' | 'ENTERPRISE';
  startDate: Date;
  endDate: Date;
  clientName: string;
  userId: number;
  plotId: string;
}

// API 响应结构
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 创建和更新时的输入类型 (可选字段)
export interface CreatePlotInput {
  name: string;
  images?: string[];
  properties?: Array<{
    iconType?: 'emoji' | 'image';
    iconValue?: string;
    icon?: string; // Legacy support
    label: string;
    value: string;
    subValue: string;
  }>;
  status?: string;
  // 新增：页面展示设置字段
  title?: string;        // 页面主标题
  subtitle?: string;     // 页面副标题
  description?: string;  // 地块名称下方的描述文本
}

export interface UpdatePlotInput extends Partial<CreatePlotInput> {}

export interface CreateTeaCategoryInput {
  name: string;
  description: string;
  imageUrl?: string;
  harvestPeriod: string;
  yieldPercentage?: number;
  sortOrder?: number;
}

export interface UpdateTeaCategoryInput extends Partial<CreateTeaCategoryInput> {}

export interface CreateHarvestInput {
  date: Date;
  weight: number;
  images: string[];
  weather?: string;
  workers?: string;
  plotId: string;
  batchId?: string;
}

export interface UpdateHarvestInput extends Partial<CreateHarvestInput> {}
