 'use client';

// Force dynamic rendering and disable all caching for this page
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

import React, { useEffect, useState, useMemo } from 'react';
import { MapPin, Mountain, Leaf, Layers, ChevronRight, Plus, Trash2, RefreshCw, MousePointerClick, FileText, Phone, Mail, QrCode, ArrowUp, ArrowDown, XCircle, Upload, ImageIcon, Globe, Share2 } from 'lucide-react';
import Link from 'next/link';
import {
  apiClient,
  uploadHeroBackgroundImage,
  uploadCategoryIcon,
  getAllHeroConfigs,
  createHeroConfig,
  updateHeroConfigById,
  deleteHeroConfig,
  toggleHeroConfigStatus
} from '@/lib/api-client';
import { TeaCategory, SiteAsset, FooterConfig, SocialLink, HeroConfig, CreatePlotInput } from '@azctea/shared';
import { ImageUpload } from '@/components/ui/image-upload';
import { InfoPopover } from '@/components/ui/info-popover';

type Plot = {
  id: string;
  name: string;
  images: string[];
  properties?: Array<{
    iconType?: 'emoji' | 'image';
    iconValue?: string;
    icon?: string; // Legacy support
    label: string;
    value: string;
    subValue: string;
  }>;
  status: string;
  // 新增：页面展示设置字段
  title?: string;        // 页面主标题
  subtitle?: string;     // 页面副标题
  description?: string;  // 地块名称下方的描述文本
};

// Template for new plot creation
const NEW_PLOT_TEMPLATE: Plot = {
  id: 'new', // distinct ID to identify creation mode
  name: '',
  images: [],
  properties: [],
  status: 'INACTIVE', // Default to OFF
  // 新增：页面展示设置默认值
  title: '核心产区',
  subtitle: '源自北纬30°黄金产茶带，不可复制的独特风味',
  description: '核心产区 · 台地系列'
};

// Sensory Profile Help Content - Granular per Field
const AromaTypeHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">香气特征</h4>
    <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
        <li><span className="font-medium text-slate-800">清鲜</span>: 像嫩叶、清新青草感，干净不杂</li>
        <li><span className="font-medium text-slate-800">嫩香</span>: 更"嫩甜"的新芽气息，细、柔、轻</li>
        <li><span className="font-medium text-slate-800">毫香</span>: 带毫毛的清甜香（偏"鲜甜"），更细腻</li>
        <li><span className="font-medium text-slate-800">豆香</span>: 类似青豆/豆仁的清香（常见于部分工艺风格）</li>
        <li><span className="font-medium text-slate-800">栗香</span>: 类似板栗/坚果的熟香（更容易被大众喜欢）</li>
        <li><span className="font-medium text-slate-800">花香</span>: 清雅花香调（不细分到兰花/栀子，避免玄学）</li>
        <li><span className="font-medium text-slate-800">蜜甜香</span>: 甜香更明显，闻起来更"甜润"</li>
    </ul>
  </div>
);

const AromaIntensityHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">强度分级</h4>
    <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
        <li><span className="font-medium text-slate-800">轻</span>: 靠近闻才明显</li>
        <li><span className="font-medium text-slate-800">显</span>: 一开盖能闻到</li>
        <li><span className="font-medium text-slate-800">浓</span>: 香气饱满留香</li>
    </ul>
  </div>
);

const TasteInitialHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">入口主感</h4>
    <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600 list-disc list-inside">
        <li><span className="font-medium text-slate-800">鲜爽</span>: 清利收口快</li>
        <li><span className="font-medium text-slate-800">清甜</span>: 甜感明显不厚</li>
        <li><span className="font-medium text-slate-800">甜润</span>: 甜+润不干</li>
        <li><span className="font-medium text-slate-800">醇厚</span>: 汤感厚饱满</li>
        <li><span className="font-medium text-slate-800">甘醇</span>: 甜感沉</li>
        <li><span className="font-medium text-slate-800">劲道</span>: 茶气强</li>
        <li><span className="font-medium text-slate-800">柔和</span>: 刺激低顺口</li>
    </ul>
  </div>
);

const TasteAfterHelp = (
  <div className="space-y-2">
    <h4 className="font-bold text-slate-900 text-sm">回味收口</h4>
    <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
        <li><span className="font-medium text-slate-800">回甘快</span>: 咽下很快回甜</li>
        <li><span className="font-medium text-slate-800">回甘久</span>: 持续时间长</li>
        <li><span className="font-medium text-slate-800">生津强</span>: 口腔生津明显</li>
        <li><span className="font-medium text-slate-800">收口净</span>: 干净利落</li>
        <li><span className="font-medium text-slate-800">微涩感</span>: 帮助预期</li>
    </ul>
  </div>
);

const BrewHelp = (
  <div className="space-y-2">
    <p>建议输入格式示例：</p>
    <div className="bg-slate-100 p-2 rounded text-xs font-mono">
      80℃ · 30s<br/>
      90℃ · 25s
    </div>
  </div>
);

const BadgeStrategyHelp = (
  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">1) 季节/时令 (最自然)</h4>
      <p className="text-xs text-slate-500">示例：当季、即将开采、已过季、头采、尾采</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">2) 稀缺度 (促转化)</h4>
      <p className="text-xs text-slate-500">示例：稀缺、少量、主产</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">3) 适合人群 (低决策成本)</h4>
      <p className="text-xs text-slate-500">示例：入门友好、送礼推荐、老茶客</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">4) 风味类 (差异化)</h4>
      <p className="text-xs text-slate-500">示例：清香型、鲜爽型、醇厚型、甜润型</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">5) 工艺/等级 (专业向)</h4>
      <p className="text-xs text-slate-500">示例：手工、精选、单芽、传统工艺</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">6) 购买状态 (强驱动)</h4>
      <p className="text-xs text-slate-500">示例：预售中、现货、余量不多</p>
    </div>

    <div className="space-y-2">
      <h4 className="font-bold text-slate-900 text-sm">7) 推荐/爆款 (情绪价值)</h4>
      <p className="text-xs text-slate-500">示例：推荐、热卖、人气</p>
    </div>
  </div>
);

export default function LandingAdminPage() {
  const [activeTab, setActiveTab] = useState<'hero' | 'plots' | 'categories' | 'backgrounds' | 'footer'>('hero');
  const [plots, setPlots] = useState<Plot[]>([]);
  const [categories, setCategories] = useState<TeaCategory[]>([]);
  const [assets, setAssets] = useState<SiteAsset[]>([]);
  const [footerConfig, setFooterConfig] = useState<FooterConfig | null>(null);
  const [heroConfigs, setHeroConfigs] = useState<HeroConfig[]>([]);
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedAssetKey, setSelectedAssetKey] = useState<string | null>(null);

  // form state
  const [form, setForm] = useState<Partial<Plot>>({});
  const [categoryForm, setCategoryForm] = useState<Partial<TeaCategory>>({});
  const [assetForm, setAssetForm] = useState<Partial<SiteAsset>>({});
  const [footerForm, setFooterForm] = useState<Partial<FooterConfig>>({});
  const [heroForm, setHeroForm] = useState<Partial<HeroConfig>>({});

  // delete confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCategoryDeleteConfirm, setShowCategoryDeleteConfirm] = useState(false);
  const [showAssetDeleteConfirm, setShowAssetDeleteConfirm] = useState(false);

  // switch active confirmation state
  const [showSwitchAlert, setShowSwitchAlert] = useState(false);
  const [pendingActiveUpdate, setPendingActiveUpdate] = useState(false);

  // toast notification state
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string; description?: string } | null>(null);

  useEffect(() => {
    loadHeroConfigs();
    loadPlots();
    loadCategories();
    loadAssets();
    loadFooterConfig();
  }, []);

  // Repopulate category form when selectedCategoryId or categories change
  useEffect(() => {
    if (selectedCategoryId && selectedCategoryId !== 'new' && categories.length > 0) {
      const selectedCategory = categories.find(cat => cat.id === selectedCategoryId);
      if (selectedCategory) {
        setCategoryForm({
          ...selectedCategory,
          // Convert empty strings to undefined for icon fields
          harvestIcon: selectedCategory.harvestIcon || undefined,
          aromaIcon: selectedCategory.aromaIcon || undefined,
          tasteIcon: selectedCategory.tasteIcon || undefined,
          brewIcon: selectedCategory.brewIcon || undefined,
          enduranceIcon: selectedCategory.enduranceIcon || undefined,
        });
      }
    }
  }, [selectedCategoryId, categories]);

  const loadPlots = async () => {
    try {
      const data = await apiClient.getPlots();
      // 迁移旧数据格式到新格式
      const migratedData = data.map(plot => ({
        ...plot,
        properties: plot.properties?.map((prop: any) => ({
          ...prop,
          iconType: (prop as any).iconType || 'emoji',
          iconValue: (prop as any).iconValue || (prop as any).icon || '📊'
        }))
      }));
      setPlots(migratedData);
    } catch (e) {
      console.error('loadPlots error', e);
    }
  };

  // 图标上传处理函数
  // 定义特定的图标上传路径
  const ICON_UPLOAD_PATH = 'azctea/落地页管理/地块信息/地块参数图标';

  const handleIconUpload = async (file: File, index: number) => {
    const currentProp = form.properties?.[index];

    // 1. 文件类型验证
    const validTypes = ['image/png', 'image/webp', 'image/svg+xml', 'image/x-icon'];
    if (!validTypes.includes(file.type)) {
      setToast({
        type: 'error',
        text: '上传失败',
        description: '不支持的格式。请使用 PNG, WebP, SVG 或 ICO 格式。'
      });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    // 2. 文件大小验证 (限制为 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setToast({
        type: 'error',
        text: '上传失败',
        description: '文件大小不能超过 2MB。'
      });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    try {
      // 3. 清理旧文件 (如果存在)
      if (currentProp?.iconType === 'image' && currentProp.iconValue && currentProp.iconValue.startsWith('http')) {
        try {
          // 直接使用URL删除COS文件
          const deleteSuccess = await apiClient.deleteFileByUrl(currentProp.iconValue);
          if (deleteSuccess) {
            console.log('已清理旧图标文件:', currentProp.iconValue);
          } else {
            console.warn('清理旧图标文件失败，但继续上传新文件');
          }
        } catch (deleteError) {
          console.warn('清理旧文件失败，但继续上传新文件:', deleteError);
        }
      }

      // 4. 上传新文件到特定路径
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', ICON_UPLOAD_PATH);

      const uploadResult = await apiClient.uploadPlotImage(file, ICON_UPLOAD_PATH);

      if (uploadResult) {
        // 5. 更新状态
        const newProps = [...(form.properties ?? [])];
        newProps[index] = {
          ...newProps[index],
          iconType: 'image' as const,
          iconValue: uploadResult
        };
        setForm({ ...form, properties: newProps });

        setToast({
          type: 'success',
          text: '上传成功',
          description: '图标已成功上传。'
        });
        setTimeout(() => setToast(null), 3000);
      } else {
        throw new Error('上传失败');
      }
    } catch (error) {
      console.error('图标上传失败:', error);
      setToast({
        type: 'error',
        text: '上传失败',
        description: '图标上传过程中出现错误，请重试。'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await apiClient.getCategories();
      setCategories(data);
    } catch (e) {
      console.error('loadCategories error', e);
    }
  };

  const loadAssets = async () => {
    try {
      const data = await apiClient.getAssets();
      setAssets(data);

      // Pre-populate with default CTA_BG if not exists
      if (!data.some(asset => asset.key === 'CTA_BG')) {
        const defaultAsset = await apiClient.createAsset({
          key: 'CTA_BG',
          name: 'CTA区域背景',
          description: '推荐尺寸 1920x1080px',
        });
        if (defaultAsset) {
          setAssets(prev => [...prev, defaultAsset]);
        }
      }
    } catch (e) {
      console.error('loadAssets error', e);
    }
  };

  const loadFooterConfig = async () => {
    try {
      // Add cache-busting timestamp to force fresh footer data
      const timestamp = new Date().getTime();
      const random = Math.random().toString(36).substring(2);
      const data = await apiClient.getFooterConfig(`?_t=${timestamp}&_r=${random}`);
      if (data) {
        setFooterConfig(data);
        // Parse socialLinks from JSON string to array if needed
        setFooterForm({
          ...data,
          socialLinks: typeof data.socialLinks === 'string'
            ? JSON.parse(data.socialLinks)
            : (data.socialLinks || [])
        });
      }
    } catch (e) {
      console.error('loadFooterConfig error', e);
    }
  };

  // 属性排序处理函数
  const moveProperty = (index: number, direction: 'up' | 'down') => {
    if (!form.properties) return;

    const newProps = [...form.properties];
    if (direction === 'up' && index > 0) {
      // 上移：与前一个元素交换
      [newProps[index], newProps[index - 1]] = [newProps[index - 1], newProps[index]];
    } else if (direction === 'down' && index < newProps.length - 1) {
      // 下移：与后一个元素交换
      [newProps[index], newProps[index + 1]] = [newProps[index + 1], newProps[index]];
    }

    setForm({ ...form, properties: newProps });
  };

  const loadHeroConfigs = async () => {
    try {
      const data = await getAllHeroConfigs();
      setHeroConfigs(data);

      // 如果没有选中项且有配置，选择第一个
      if (!selectedHeroId && data.length > 0) {
        setSelectedHeroId(data[0].id);
        setHeroForm(data[0]);
      } else if (selectedHeroId) {
        // 如果有选中项，更新表单数据
        const selected = data.find(h => h.id === selectedHeroId);
        if (selected) {
          setHeroForm(selected);
        }
      }
    } catch (e) {
      console.error('loadHeroConfigs error', e);
    }
  };

  const handleSave = async () => {
    if (!form.name?.trim()) {
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请填写地块名称'
      });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    const payload: CreatePlotInput = {
      name: form.name,
      images: form.images ?? [],
      properties: (form.properties ?? []).map(prop => ({
        iconType: prop.iconType || 'emoji',
        iconValue: prop.iconValue || prop.icon || '📊',
        label: prop.label,
        value: prop.value,
        subValue: prop.subValue
      })),
      status: form.status,
      // 新增：页面展示设置字段
      title: form.title,
      subtitle: form.subtitle,
      description: form.description,
    };
    try {
      if (selectedPlotId === 'new') {
        // Create new plot
        const newPlot = await apiClient.createPlot(payload);
        await loadPlots();
                             // After creation, select the newly created plot
                             if (newPlot && newPlot.id) {
                               setSelectedPlotId(newPlot.id);
                               setForm(newPlot);
                             }
                             setToast({
                               type: 'success',
                               text: '地块创建成功',
                               description: '新地块已添加到列表中'
                             });
                             setTimeout(() => setToast(null), 3000);
      } else {
        // Update existing plot
        await apiClient.updatePlot(selectedPlotId!, payload);
        await loadPlots();
        setToast({
          type: 'success',
          text: '保存成功',
          description: '地块信息已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleDeletePlot = async () => {
    if (!selectedPlotId || selectedPlotId === 'new') return;

    try {
      await apiClient.deletePlot(selectedPlotId);
      await loadPlots();
      setSelectedPlotId(null);
      setForm({});
      setToast({
        type: 'success',
        text: '地块删除成功',
        description: '地块及其所有影像文件已被删除'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('delete plot error', e);
      setToast({
        type: 'error',
        text: '删除失败',
        description: '请稍后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
    setShowDeleteConfirm(false);
  };

  const handleSaveCategory = async () => {
    const payload = {
      name: categoryForm.name || '',
      description: categoryForm.description || '',
      imageUrl: categoryForm.imageUrl,
      harvestPeriod: categoryForm.harvestPeriod || '',
      harvestIcon: categoryForm.harvestIcon || '',
      yieldPercentage: categoryForm.yieldPercentage || 0,
      sortOrder: categoryForm.sortOrder || 0,
      // Sensory Profile Fields
      aromaType: categoryForm.aromaType,
      aromaIntensity: categoryForm.aromaIntensity,
      tasteInitial: categoryForm.tasteInitial,
      tasteAfter: categoryForm.tasteAfter,
      brewCount: categoryForm.brewCount,
      brewTemp: categoryForm.brewTemp,
      brewTime: categoryForm.brewTime,
      // Badge Field
      badge: categoryForm.badge,
      // Custom Icon Fields - Always send to allow deletion (empty strings will clear the field)
      aromaIcon: categoryForm.aromaIcon || '',
      tasteIcon: categoryForm.tasteIcon || '',
      brewIcon: categoryForm.brewIcon || '',
      enduranceIcon: categoryForm.enduranceIcon || '',
    };
    try {
      if (selectedCategoryId === 'new') {
        // Create new category
        const newCategory = await apiClient.createCategory(payload);
        await loadCategories();
        // After creation, select the newly created category
        if (newCategory && newCategory.id) {
          setSelectedCategoryId(newCategory.id);
          setCategoryForm({
            ...newCategory,
            // Convert empty strings to undefined for icon fields
            aromaIcon: newCategory.aromaIcon || undefined,
            tasteIcon: newCategory.tasteIcon || undefined,
            brewIcon: newCategory.brewIcon || undefined,
            enduranceIcon: newCategory.enduranceIcon || undefined,
          });
        }
        setToast({
          type: 'success',
          text: '茶叶品类创建成功',
          description: '新品类已添加到列表中'
        });
        setTimeout(() => setToast(null), 3000);
      } else {
        // Update existing category
        await apiClient.updateCategory(selectedCategoryId!, payload);
        await loadCategories();
        setToast({
          type: 'success',
          text: '保存成功',
          description: '茶叶品类信息已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  // Category Icon Upload Handlers
  const handleUploadAromaIcon = async (file: File) => {
    try {
      const iconUrl = await uploadCategoryIcon(file);
      if (iconUrl) {
        setCategoryForm(prev => ({ ...prev, aromaIcon: iconUrl }));
      }
    } catch (error) {
      console.error('上传香型图标失败:', error);
    }
  };

  const handleUploadTasteIcon = async (file: File) => {
    try {
      const iconUrl = await uploadCategoryIcon(file);
      if (iconUrl) {
        setCategoryForm(prev => ({ ...prev, tasteIcon: iconUrl }));
      }
    } catch (error) {
      console.error('上传滋味图标失败:', error);
    }
  };

  const handleUploadBrewIcon = async (file: File) => {
    try {
      const iconUrl = await uploadCategoryIcon(file);
      if (iconUrl) {
        setCategoryForm(prev => ({ ...prev, brewIcon: iconUrl }));
      }
    } catch (error) {
      console.error('上传冲泡图标失败:', error);
    }
  };

  const handleUploadEnduranceIcon = async (file: File) => {
    try {
      const iconUrl = await uploadCategoryIcon(file);
      if (iconUrl) {
        setCategoryForm(prev => ({ ...prev, enduranceIcon: iconUrl }));
      }
    } catch (error) {
      console.error('上传耐泡图标失败:', error);
    }
  };

  // Remove Icon Handlers
  const handleRemoveAromaIcon = () => {
    setCategoryForm(prev => ({ ...prev, aromaIcon: undefined }));
  };

  const handleRemoveTasteIcon = () => {
    setCategoryForm(prev => ({ ...prev, tasteIcon: undefined }));
  };

  const handleRemoveBrewIcon = () => {
    setCategoryForm(prev => ({ ...prev, brewIcon: undefined }));
  };

  const handleRemoveEnduranceIcon = () => {
    setCategoryForm(prev => ({ ...prev, enduranceIcon: undefined }));
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategoryId || selectedCategoryId === 'new') return;

    try {
      await apiClient.deleteCategory(selectedCategoryId);
      await loadCategories();
      setSelectedCategoryId(null);
      setCategoryForm({});
      setToast({
        type: 'success',
        text: '茶叶品类删除成功',
        description: '品类及其封面图片已被删除'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('delete category error', e);
      setToast({
        type: 'error',
        text: '删除失败',
        description: '请稍后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
    setShowCategoryDeleteConfirm(false);
  };

  const handleSaveAsset = async () => {
    const payload = {
      name: assetForm.name || '',
      imageUrl: assetForm.imageUrl,
      description: assetForm.description,
    };
    try {
      if (selectedAssetKey) {
        // Update existing asset
        await apiClient.updateAsset(selectedAssetKey, payload);
        await loadAssets();
        setToast({
          type: 'success',
          text: '保存成功',
          description: '网站资源已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleDeleteAsset = async () => {
    if (!selectedAssetKey) return;

    try {
      await apiClient.deleteAsset(selectedAssetKey);
      await loadAssets();
      setSelectedAssetKey(null);
      setAssetForm({});
      setToast({
        type: 'success',
        text: '网站资源删除成功',
        description: '资源及其图片已被删除'
      });
      setTimeout(() => setToast(null), 3000);
    } catch (e) {
      console.error('delete asset error', e);
      setToast({
        type: 'error',
        text: '删除失败',
        description: '请稍后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
    setShowAssetDeleteConfirm(false);
  };

  const handleSaveFooter = async () => {
    try {
      // 确保只发送可更新的字段，排除 id 和 updatedAt
      const updateData = {
        // New fields
        siteName: footerForm.siteName,
        logoUrl: footerForm.logoUrl,
        socialLinks: footerForm.socialLinks,
        // Existing fields
        copyright: footerForm.copyright,
        icp: footerForm.icp,
        police: footerForm.police,
        phone: footerForm.phone,
        email: footerForm.email,
        address: footerForm.address,
        qrCodeUrl: footerForm.qrCodeUrl,
      };

      const updatedConfig = await apiClient.updateFooterConfig(updateData);
      if (updatedConfig) {
        setFooterConfig(updatedConfig);
        // Parse socialLinks from JSON string to array if needed
        setFooterForm({
          ...updatedConfig,
          socialLinks: typeof updatedConfig.socialLinks === 'string'
            ? JSON.parse(updatedConfig.socialLinks)
            : (updatedConfig.socialLinks || [])
        }); // 同步更新表单状态
        setToast({
          type: 'success',
          text: '保存成功',
          description: '页脚配置已更新'
        });
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setToast({
        type: 'error',
        text: '保存失败',
        description: '请检查输入信息后重试'
      });
      setTimeout(() => setToast(null), 3000);
    }
  };

  const selectedPlot = selectedPlotId === 'new'
    ? NEW_PLOT_TEMPLATE
    : plots.find((p) => p.id === selectedPlotId) ?? null;

  // Sort plots: Active first, then by name
  const sortedPlots = useMemo(() => {
    return [...plots].sort((a, b) => {
      // Active comes first
      if (a.status === 'ACTIVE' && b.status !== 'ACTIVE') return -1;
      if (a.status !== 'ACTIVE' && b.status === 'ACTIVE') return 1;
      // Then sort by name
      return a.name.localeCompare(b.name);
    });
  }, [plots]);

   return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-md text-white shadow-lg max-w-sm ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          <div className="font-medium">{toast.text}</div>
          {toast.description && (
            <div className="text-sm opacity-90 mt-1">{toast.description}</div>
          )}
        </div>
      )}

      {/* Tabs */}
       <div className="sticky top-16 z-40 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 rounded-xl border border-b p-4 shadow-sm flex items-center gap-4">
         <nav className="flex gap-2">
           <button
             onClick={() => {
               setActiveTab('hero');
               loadHeroConfigs();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'hero' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             首屏设置
           </button>
           <button
             onClick={() => setActiveTab('plots')}
             className={`px-3 py-1 rounded-md ${activeTab === 'plots' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             地块信息
           </button>
           <button
             onClick={() => {
               setActiveTab('categories');
               loadCategories();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'categories' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             品类管理
           </button>
           <button
             onClick={() => {
               setActiveTab('backgrounds');
               loadAssets();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'backgrounds' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             背景图设置
           </button>
           <button
             onClick={() => {
               setActiveTab('footer');
               loadFooterConfig();
             }}
             className={`px-3 py-1 rounded-md ${activeTab === 'footer' ? 'bg-green-50 border border-green-200' : 'text-slate-600'}`}
           >
             页脚设置
           </button>
         </nav>
       </div>

       {/* Content */}
       {activeTab === 'hero' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar - Hero Config List */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">首屏配置列表</h3>
               <button
                 onClick={() => {
                   // 创建新配置
                   const newConfig = {
                     name: '新配置',
                     brandName: 'AZCTEA',
                     title: '来自自然的馈赠，传承匠心品质',
                     subtitle: '',
                     status: 'INACTIVE' as const
                   };
                   setHeroForm(newConfig);
                   setSelectedHeroId(null);
                 }}
                 className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
               >
                 <Plus className="h-4 w-4" />
                 新建
               </button>
             </div>

             <div className="space-y-2">
               {heroConfigs.map((config) => (
                 <div
                   key={config.id}
                   onClick={() => {
                     setSelectedHeroId(config.id);
                     setHeroForm(config);
                   }}
                   className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                     selectedHeroId === config.id
                       ? 'bg-green-50 border-green-200'
                       : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                   }`}
                 >
                   <div className="flex items-center justify-between">
                     <div className="flex-1">
                       <div className="font-medium text-sm">{config.name}</div>
                       <div className="text-xs text-gray-500 truncate">{config.title}</div>
                     </div>
                     <div className={`px-2 py-1 rounded text-xs font-medium ${
                       config.status === 'ACTIVE'
                         ? 'bg-green-100 text-green-800'
                         : 'bg-gray-100 text-gray-600'
                     }`}>
                       {config.status === 'ACTIVE' ? '展示中' : '未激活'}
                     </div>
                   </div>
                 </div>
               ))}
               {heroConfigs.length === 0 && (
                 <div className="text-center py-8 text-gray-500">
                   <Layers className="h-12 w-12 mx-auto mb-2 opacity-50" />
                   <p className="text-sm">暂无首屏配置</p>
                   <p className="text-xs">点击"新建"创建第一个配置</p>
                 </div>
               )}
             </div>
           </aside>

           {/* Right Panel - Hero Config Editor */}
           <div className="lg:w-3/4 bg-white rounded-xl border p-6 shadow-sm">
             {selectedHeroId || heroForm.name ? (
               <>
                 <div className="flex items-center justify-between mb-6">
                   <h3 className="text-xl font-semibold">
                     {selectedHeroId ? '编辑配置' : '新建配置'}
                   </h3>
                   {selectedHeroId && (
                     <div className="flex gap-2">
                       <button
                         onClick={async () => {
                           if (selectedHeroId) {
                             try {
                               const result = await toggleHeroConfigStatus(selectedHeroId);
                               if (result) {
                                 await loadHeroConfigs();
                                 setToast({
                                   type: 'success',
                                   text: '状态切换成功',
                                   description: result.status === 'ACTIVE' ? '配置已激活并展示' : '配置已停用'
                                 });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             } catch (error) {
                               console.error('切换状态失败:', error);
                               setToast({ type: 'error', text: '切换状态失败', description: '请稍后重试' });
                               setTimeout(() => setToast(null), 3000);
                             }
                           }
                         }}
                         className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                           heroForm.status === 'ACTIVE'
                             ? 'bg-red-100 text-red-800 hover:bg-red-200'
                             : 'bg-green-100 text-green-800 hover:bg-green-200'
                         }`}
                       >
                         {heroForm.status === 'ACTIVE' ? '停用' : '激活'}
                       </button>
                       <button
                         onClick={async () => {
                           if (selectedHeroId && confirm('确定要删除这个配置吗？')) {
                             try {
                               const success = await deleteHeroConfig(selectedHeroId);
                               if (success) {
                                 await loadHeroConfigs();
                                 setToast({ type: 'success', text: '删除成功' });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             } catch (error) {
                               console.error('删除失败:', error);
                               setToast({ type: 'error', text: '删除失败', description: '请稍后重试' });
                               setTimeout(() => setToast(null), 3000);
                             }
                           }
                         }}
                         className="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                       >
                         删除
                       </button>
                     </div>
                   )}
                 </div>

                 <div className="space-y-6">
                   {/* Basic Info */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium text-gray-700 mb-2">配置名称</label>
                       <input
                         type="text"
                         value={heroForm.name || ''}
                         onChange={(e) => setHeroForm({ ...heroForm, name: e.target.value })}
                         placeholder="例如：默认主题、春节活动"
                         className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                       />
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-gray-700 mb-2">品牌名称</label>
                       <input
                         type="text"
                         value={heroForm.brandName || ''}
                         onChange={(e) => setHeroForm({ ...heroForm, brandName: e.target.value })}
                         placeholder="AZCTEA"
                         className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                       />
                     </div>
                   </div>

                   {/* Content */}
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">主标题</label>
                     <textarea
                       value={heroForm.title || ''}
                       onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                       placeholder="来自自然的馈赠，传承匠心品质"
                       rows={3}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                     />
                   </div>

                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">副标题（可选）</label>
                     <textarea
                       value={heroForm.subtitle || ''}
                       onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
                       placeholder="我们致力于将传统茶文化与现代科技完美融合，为您呈现最优质的茶叶产品和服务"
                       rows={4}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                     />
                   </div>

                   {/* Background Image */}
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-2">背景图片（可选）</label>
                     <div className="space-y-4">
                       {heroForm.backgroundImageUrl ? (
                         <div className="relative">
                           <img
                             src={heroForm.backgroundImageUrl}
                             alt="首屏背景"
                             className="w-full h-48 object-cover rounded-lg"
                           />
                           <button
                             onClick={() => setHeroForm({ ...heroForm, backgroundImageUrl: undefined })}
                             className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                           >
                             <Trash2 className="h-4 w-4" />
                           </button>
                         </div>
                       ) : (
                         <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                           <Layers className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                           <p className="text-gray-600 mb-4">暂无背景图片</p>
                           <input
                             type="file"
                             accept="image/*"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (file) {
                                 try {
                                   const imageUrl = await uploadHeroBackgroundImage(file);
                                   if (imageUrl) {
                                     setHeroForm({ ...heroForm, backgroundImageUrl: imageUrl });
                                   }
                                 } catch (error) {
                                   console.error('上传失败:', error);
                                 }
                               }
                             }}
                             className="hidden"
                             id="hero-bg-upload"
                           />
                           <label
                             htmlFor="hero-bg-upload"
                             className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 cursor-pointer transition-colors"
                           >
                             <Plus className="h-4 w-4" />
                             上传图片
                           </label>
                         </div>
                       )}
                     </div>
                   </div>

                   {/* Save Button */}
                   <div className="flex justify-end">
                     <button
                       onClick={async () => {
                         try {
                           let result: HeroConfig | null = null;

                           if (selectedHeroId) {
                             // 更新现有配置
                             result = await updateHeroConfigById(selectedHeroId, heroForm);
                           } else {
                             // 创建新配置
                             result = await createHeroConfig(heroForm as any);
                           }

                           if (result) {
                             await loadHeroConfigs();
                             setToast({
                               type: 'success',
                               text: selectedHeroId ? '更新成功' : '创建成功',
                               description: selectedHeroId ? '首屏配置已更新' : '新配置已创建'
                             });
                             setTimeout(() => setToast(null), 3000);

                             if (!selectedHeroId) {
                               setSelectedHeroId(result.id);
                             }
                           }
                         } catch (error) {
                           console.error('保存失败:', error);
                           setToast({ type: 'error', text: '保存失败', description: '请稍后重试' });
                           setTimeout(() => setToast(null), 3000);
                         }
                       }}
                       className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors font-medium"
                     >
                       {selectedHeroId ? '更新配置' : '创建配置'}
                     </button>
                   </div>
                 </div>
               </>
             ) : (
               <div className="text-center py-12">
                 <Layers className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                 <h3 className="text-lg font-medium text-gray-900 mb-2">选择或新建配置</h3>
                 <p className="text-gray-600">从左侧列表选择一个配置进行编辑，或点击"新建"创建新配置</p>
               </div>
             )}
           </div>
         </div>
       )}

       {activeTab === 'plots' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">地块列表</h3>
               <button
                className="inline-flex items-center p-2 rounded-md text-green-600 hover:bg-green-50"
                onClick={() => {
                  // new plot - use template
                  setSelectedPlotId(NEW_PLOT_TEMPLATE.id);
                  setForm(NEW_PLOT_TEMPLATE);
                }}
              >
                 <Plus className="h-5 w-5" />
               </button>
             </div>

             <ul className="space-y-2">
              {sortedPlots.map((p) => (
                <li
                  key={p.id}
                  onClick={() => {
                    setSelectedPlotId(p.id);
                    setForm(p);
                  }}
                  className={`cursor-pointer p-3 rounded-md flex items-center justify-between ${selectedPlotId === p.id ? 'bg-green-50 border-l-4 border-green-600' : p.status === 'ACTIVE' ? 'bg-green-50/50 border-l-4 border-green-500' : 'hover:bg-slate-50'}`}
                >
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      {p.name}
                      {p.status === 'ACTIVE' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          展示中
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.status === 'ACTIVE' ? '前台展示' : '未展示'}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </li>
              ))}
             </ul>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             {selectedPlotId ? (
               <>
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
                   <div>
                    <h2 className="text-xl font-semibold">编辑：{form?.name ?? '新建地块'}</h2>
                    <p className="text-sm text-slate-500">编辑地块信息与展示内容</p>
                   </div>
                   <div>
                    <button
                      className="bg-green-600 text-white px-4 py-2 rounded-md"
                      onClick={handleSave}
                    >
                      保存更改
                    </button>
                   </div>
                 </div>

             {/* Card: 基本信息 */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3">基本信息</h3>
               <div className="space-y-4">
                 <div>
                   <label className="text-sm text-slate-600">名称</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={form?.name ?? ''}
                     onChange={(e) => setForm({ ...form, name: e.target.value })}
                   />
                 </div>

                 <div>
                   <label className="text-sm text-slate-600">地块描述</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     placeholder="核心产区 · 台地系列"
                     value={form?.description ?? ''}
                     onChange={(e) => setForm({ ...form, description: e.target.value })}
                   />
                   <p className="text-xs text-slate-500 mt-1">显示在地块名称下方的描述文字</p>
                 </div>

                 {/* 页面展示设置 */}
                 <div className="border-t pt-4 mt-4">
                   <h4 className="font-medium text-slate-700 mb-3">页面展示设置</h4>
                   <div className="space-y-3">
                     <div>
                       <label className="text-sm text-slate-600">页面主标题</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         placeholder="核心产区"
                         value={form?.title ?? ''}
                         onChange={(e) => setForm({ ...form, title: e.target.value })}
                       />
                       <p className="text-xs text-slate-500 mt-1">显示在页面顶部的标题文字</p>
                     </div>

                     <div>
                       <label className="text-sm text-slate-600">页面副标题</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         placeholder="源自北纬30°黄金产茶带，不可复制的独特风味"
                         value={form?.subtitle ?? ''}
                         onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                       />
                       <p className="text-xs text-slate-500 mt-1">显示在主标题下方的描述文字</p>
                     </div>

                   </div>
                 </div>

                 <div>
                   <label className="text-sm text-slate-600">地块状态</label>
                   <div className="mt-1">
                     <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form?.status === 'ACTIVE'}
                        onChange={(e) => {
                          const newStatus = e.target.checked ? 'ACTIVE' : 'INACTIVE';

                          if (newStatus === 'ACTIVE') {
                            // Check if there's already an active plot
                            const hasActivePlot = plots.some(p => p.status === 'ACTIVE' && p.id !== selectedPlotId);
                            if (hasActivePlot) {
                              // Show confirmation dialog
                              setShowSwitchAlert(true);
                              setPendingActiveUpdate(true);
                              return;
                            }
                          }

                          // No conflict, update immediately
                          setForm({ ...form, status: newStatus });
                        }}
                      />
                       <span className="text-sm">启用展示 (在前台可见)</span>
                     </label>
                   </div>
                 </div>
               </div>
             </div>

             {/* Card 1: Visuals */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3">地块影像</h3>
               <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                 {(form?.images ?? []).map((img, idx) => (
                   <div key={idx}>
                     {/* Mobile Layout (< md): Vertical stack */}
                     <div className="md:hidden flex flex-col">
                       <div className="h-32 rounded overflow-hidden">
                         <img src={img} alt={`img-${idx}`} className="w-full h-full object-cover" />
                       </div>
                       <div className="flex justify-between items-center mt-2 px-1">
                         <label className="flex items-center gap-1 px-3 py-1 border border-blue-200 rounded-md text-sm text-blue-600 hover:bg-blue-50 cursor-pointer">
                           <RefreshCw className="h-4 w-4" />
                           替换
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadPlotImage(file);
                                 if (url) {
                                   const newImages = [...(form.images ?? [])];
                                   newImages[idx] = url;
                                   setForm({ ...form, images: newImages });
                             } else {
                               setToast({
                                 type: 'error',
                                 text: '替换失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                               } catch (err) {
                                 console.error(err);
                                 alert(`替换失败: ${file.name}`);
                               }
                             }}
                           />
                         </label>
                         <button
                           className="flex items-center gap-1 px-3 py-1 border border-red-200 rounded-md text-sm text-red-600 hover:bg-red-50"
                           onClick={() => {
                             const newImages = (form.images ?? []).filter((_, i) => i !== idx);
                             setForm({ ...form, images: newImages });
                           }}
                         >
                           <Trash2 className="h-4 w-4" />
                           删除
                         </button>
                       </div>
                     </div>

                     {/* Desktop Layout (>= md): Overlay style */}
                     <div className="hidden md:block relative h-24 rounded overflow-hidden group">
                       <img src={img} alt={`img-${idx}`} className="w-full h-full object-cover" />
                       <div className="absolute top-1 right-1 flex gap-2">
                         <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                           <RefreshCw className="h-4 w-4 text-blue-600" />
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadPlotImage(file);
                                 if (url) {
                                   const newImages = [...(form.images ?? [])];
                                   newImages[idx] = url;
                                   setForm({ ...form, images: newImages });
                             } else {
                               setToast({
                                 type: 'error',
                                 text: '替换失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                               } catch (err) {
                                 console.error(err);
                                 alert(`替换失败: ${file.name}`);
                               }
                             }}
                           />
                         </label>
                         <button
                           className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                           onClick={() => {
                             const newImages = (form.images ?? []).filter((_, i) => i !== idx);
                             setForm({ ...form, images: newImages });
                           }}
                           title="删除"
                         >
                           <Trash2 className="h-4 w-4 text-red-600" />
                         </button>
                       </div>
                     </div>
                   </div>
                 ))}

                 {/* Upload box */}
                 <div className="h-24 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                   <label className="cursor-pointer">
                     上传
                     <input
                       type="file"
                       accept="image/*"
                       multiple
                       className="hidden"
                       onChange={async (e) => {
                         const files = e.target.files;
                         if (!files || files.length === 0) return;

                         for (let i = 0; i < files.length; i++) {
                           const file = files[i];
                           try {
                             const url = await apiClient.uploadPlotImage(file);
                             if (url) {
                               setForm({ ...form, images: [...(form.images ?? []), url] });
                             } else {
                               alert(`上传失败: ${file.name}`);
                             }
                           } catch (err) {
                             console.error(err);
                             setToast({
                               type: 'error',
                               text: '上传失败',
                               description: `文件: ${file.name}`
                             });
                             setTimeout(() => setToast(null), 3000);
                           }
                         }
                       }}
                     />
                   </label>
                 </div>
               </div>

              {/* Card 3: Dynamic Properties */}
              <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                <h3 className="font-semibold mb-3">地块参数配置</h3>
                <div className="space-y-3">
                  {(form.properties ?? []).map((prop, idx) => (
                    <div key={idx} className="relative">
                      {/* Mobile Layout (< md) */}
                      <div className="md:hidden space-y-2 p-3 border rounded-lg">
                        {/* Icon Type Selector */}
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium">图标类型:</span>
                          <select
                            className="border rounded px-2 py-1 text-sm"
                            value={prop.iconType || 'emoji'}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = {
                                ...newProps[idx],
                                iconType: e.target.value as 'emoji' | 'image',
                                iconValue: '' // Reset icon value when changing type
                              };
                              setForm({ ...form, properties: newProps });
                            }}
                          >
                            <option value="emoji">Emoji</option>
                            <option value="image">图片</option>
                          </select>
                        </div>

                        {/* Icon Value Input */}
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-10 border rounded flex items-center justify-center text-lg">
                            {prop.iconType === 'image' && prop.iconValue ? (
                              <img src={prop.iconValue} alt="icon" className="w-6 h-6 object-contain" />
                            ) : (
                              prop.iconValue || '😊'
                            )}
                          </div>
                          {prop.iconType === 'emoji' ? (
                            <input
                              className="w-16 text-center border rounded-md px-2 py-1 shrink-0"
                              value={prop.iconValue}
                              onChange={(e) => {
                                const newProps = [...(form.properties ?? [])];
                                newProps[idx] = { ...newProps[idx], iconValue: e.target.value };
                                setForm({ ...form, properties: newProps });
                              }}
                              placeholder="😊"
                              maxLength={2}
                            />
                          ) : (
                            <div className="flex items-center gap-1">
                              {/* 隐藏的文件输入 */}
                              <input
                                type="file"
                                accept=".svg,.png,.webp,.ico"
                                className="hidden"
                                id={`mobile-icon-upload-${idx}`}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleIconUpload(file, idx);
                                  }
                                }}
                              />
                              {/* 上传按钮 */}
                              <label
                                htmlFor={`mobile-icon-upload-${idx}`}
                                className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 cursor-pointer whitespace-nowrap"
                              >
                                {prop.iconValue && prop.iconType === 'image' ? '替换' : '上传'}
                              </label>
                            </div>
                          )}
                          <input
                            className="w-full border rounded-md px-3 py-1"
                            value={prop.label}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], label: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="参数名称"
                          />
                        </div>

                        <div className="flex gap-2">
                          <input
                            className="w-full border rounded-md px-3 py-1"
                            value={prop.value}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], value: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="参数值"
                          />
                          <input
                            className="w-full border rounded-md px-3 py-1 text-slate-500"
                            value={prop.subValue}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], subValue: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="子值"
                          />
                        </div>

                        <button
                          className="absolute top-2 right-2 p-1 text-red-600 hover:bg-red-50 rounded"
                          onClick={() => {
                            const newProps = (form.properties ?? []).filter((_, i) => i !== idx);
                            setForm({ ...form, properties: newProps });
                          }}
                        >
                          🗑️
                        </button>
                      </div>

                      {/* Desktop Layout (>= md) */}
                      <div className="hidden md:flex items-center gap-3">
                        {/* Col 1: Icon Controls (Fixed Width Group) */}
                        <div className="flex items-center gap-2 shrink-0">
                          {/* Icon Type Selector */}
                          <select
                            className="w-20 border rounded px-2 py-1 text-sm shrink-0"
                            value={prop.iconType || 'emoji'}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = {
                                ...newProps[idx],
                                iconType: e.target.value as 'emoji' | 'image',
                                iconValue: '' // Reset icon value when changing type
                              };
                              setForm({ ...form, properties: newProps });
                            }}
                          >
                            <option value="emoji">Emoji</option>
                            <option value="image">图片</option>
                          </select>

                          {/* Icon Value Input */}
                          <div className="w-10 h-10 border rounded flex items-center justify-center text-lg shrink-0">
                            {prop.iconType === 'image' && prop.iconValue ? (
                              <img src={prop.iconValue} alt="icon" className="w-8 h-8 object-contain shrink-0" />
                            ) : (
                              prop.iconValue || '😊'
                            )}
                          </div>

                          {/* Upload/Replace Button or Emoji Input */}
                          <div className="w-16 shrink-0">
                            {prop.iconType === 'emoji' ? (
                              <input
                                className="w-full text-center border rounded-md px-2 py-1"
                                value={prop.iconValue}
                                onChange={(e) => {
                                  const newProps = [...(form.properties ?? [])];
                                  newProps[idx] = { ...newProps[idx], iconValue: e.target.value };
                                  setForm({ ...form, properties: newProps });
                                }}
                                placeholder="😊"
                                maxLength={2}
                              />
                            ) : (
                              <div className="flex items-center gap-1">
                                {/* 隐藏的文件输入 */}
                                <input
                                  type="file"
                                  accept=".svg,.png,.webp,.ico"
                                  className="hidden"
                                  id={`icon-upload-${idx}`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleIconUpload(file, idx);
                                    }
                                  }}
                                />
                                {/* 上传按钮 */}
                                <label
                                  htmlFor={`icon-upload-${idx}`}
                                  className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 cursor-pointer whitespace-nowrap"
                                >
                                  {prop.iconValue && prop.iconType === 'image' ? '替换' : '上传'}
                                </label>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Col 2: Inputs (Flexible Group) */}
                        <div className="flex flex-1 items-center gap-2 min-w-0">
                          {/* Label (Fixed width) */}
                          <input
                            className="w-24 border rounded-md px-3 py-1 shrink-0"
                            value={prop.label}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], label: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="参数名称"
                          />

                          {/* Value (Fill remaining) */}
                          <input
                            className="flex-1 border rounded-md px-3 py-1 min-w-0"
                            value={prop.value}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], value: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="参数值"
                          />

                          {/* Sub-value (Small fixed width) */}
                          <input
                            className="w-20 border rounded-md px-3 py-1 text-slate-500 shrink-0"
                            value={prop.subValue}
                            onChange={(e) => {
                              const newProps = [...(form.properties ?? [])];
                              newProps[idx] = { ...newProps[idx], subValue: e.target.value };
                              setForm({ ...form, properties: newProps });
                            }}
                            placeholder="子值"
                          />
                        </div>
                        {/* Sort Buttons */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            className="p-1 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => moveProperty(idx, 'up')}
                            disabled={idx === 0}
                            title="上移"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            className="p-1 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => moveProperty(idx, 'down')}
                            disabled={idx === (form.properties?.length ?? 0) - 1}
                            title="下移"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Delete Button */}
                        <button
                          className="shrink-0 p-1 text-red-600 hover:bg-red-50 rounded"
                          onClick={() => {
                            const newProps = (form.properties ?? []).filter((_, i) => i !== idx);
                            setForm({ ...form, properties: newProps });
                          }}
                          title="删除"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}

                  <div>
                    <button
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-sm text-slate-700 hover:bg-slate-100"
                      onClick={() => {
                        const newProps = [...(form.properties ?? []), {
                          iconType: 'emoji' as const,
                          iconValue: '',
                          label: '',
                          value: '',
                          subValue: ''
                        }];
                        setForm({ ...form, properties: newProps });
                      }}
                    >
                      ➕ 添加参数
                    </button>
                  </div>
                </div>
              </div>
             </div>

             {/* Danger Zone - Delete Plot */}
             {selectedPlotId && selectedPlotId !== 'new' && (
               <div className="mt-8 pt-6 border-t border-red-200">
                 <div className="flex justify-between items-center">
                   <div>
                     <h4 className="text-sm font-medium text-red-600">删除此地块</h4>
                     <p className="text-xs text-slate-500">此操作不可逆，将删除地块及其所有影像文件。</p>
                   </div>
                   <button
                     className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                     onClick={() => setShowDeleteConfirm(true)}
                   >
                     删除地块
                   </button>
                 </div>
               </div>
             )}

             {/* Delete Confirmation Dialog */}
             {showDeleteConfirm && (
               <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                 <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                   <h3 className="text-lg font-semibold text-slate-900 mb-2">确认删除？</h3>
                   <p className="text-sm text-slate-600 mb-6">
                     这将永久删除该地块及所有云端图片。此操作不可逆。
                   </p>
                   <div className="flex justify-end gap-3">
                     <button
                       className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                       onClick={() => setShowDeleteConfirm(false)}
                     >
                       取消
                     </button>
                     <button
                       className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                       onClick={handleDeletePlot}
                     >
                       删除
                     </button>
                   </div>
                 </div>
               </div>
             )}

             {/* Switch Active Confirmation Dialog */}
             {showSwitchAlert && (
               <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                 <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                   <h3 className="text-lg font-semibold text-slate-900 mb-2">切换展示地块？</h3>
                   <p className="text-sm text-slate-600 mb-6">
                     当前已有地块正在展示中。开启此地块将自动关闭旧地块的展示状态。
                   </p>
                   <div className="flex justify-end gap-3">
                     <button
                       className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                       onClick={() => {
                         setShowSwitchAlert(false);
                         setPendingActiveUpdate(false);
                       }}
                     >
                       取消
                     </button>
                     <button
                       className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                       onClick={async () => {
                         // Force UI update immediately (Visual feedback)
                         setForm({ ...form, status: 'ACTIVE' });

                         // Close alert FIRST to prevent UI glitch
                         setShowSwitchAlert(false);
                         setPendingActiveUpdate(false);

                        // Get the RAW form data snapshot and ensure status is TRUE
                        if (!form.name?.trim()) {
                          setToast({
                            type: 'error',
                            text: '操作失败',
                            description: '请填写地块名称'
                          });
                          setTimeout(() => setToast(null), 3000);
                          return;
                        }

                        const payload: CreatePlotInput = {
                          name: form.name,
                          images: form.images ?? [],
                          properties: (form.properties ?? []).map(prop => ({
                            iconType: prop.iconType || 'emoji',
                            iconValue: prop.iconValue || prop.icon || '📊',
                            label: prop.label,
                            value: prop.value,
                            subValue: prop.subValue
                          })),
                          status: 'ACTIVE', // Explicitly set to ACTIVE
                          // 新增：页面展示设置字段
                          title: form.title,
                          subtitle: form.subtitle,
                          description: form.description
                        };

                        // DIRECTLY call the save logic
                        try {
                          if (selectedPlotId === 'new') {
                            // Create new plot
                            const newPlot = await apiClient.createPlot(payload);
                             await loadPlots();
                             // After creation, select the newly created plot
                             if (newPlot && newPlot.id) {
                               setSelectedPlotId(newPlot.id);
                               setForm(newPlot);
                             }
                             setToast({
                               type: 'success',
                               text: '地块创建成功',
                               description: '新地块已添加到列表中'
                             });
                             setTimeout(() => setToast(null), 3000);
                           } else {
                             // Update existing plot
                             await apiClient.updatePlot(selectedPlotId!, payload);
                             await loadPlots();
                             setToast({
                               type: 'success',
                               text: '切换展示地块成功',
                               description: '当前地块已置顶并启用展示'
                             });
                             setTimeout(() => setToast(null), 3000);
                           }
                         } catch (e) {
                           console.error(e);
                           setToast({
                             type: 'error',
                             text: '切换失败',
                             description: '请手动点击保存重试'
                           });
                           setTimeout(() => setToast(null), 3000);
                         }
                       }}
                     >
                       确认切换
                     </button>
                   </div>
                 </div>
               </div>
             )}
               </>
             ) : (
               <div className="bg-white rounded-xl border p-8 shadow-sm flex flex-col items-center justify-center text-center h-96">
                 <MousePointerClick className="h-16 w-16 text-slate-300 mb-4" />
                 <h3 className="text-lg font-medium text-slate-600 mb-2">请在左侧选择地块进行编辑</h3>
                 <p className="text-sm text-slate-500">点击左侧的地块列表项来开始编辑</p>
               </div>
             )}
           </main>
         </div>
       )}

       {activeTab === 'backgrounds' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">背景资源列表</h3>
               <button
                 className="inline-flex items-center p-2 rounded-md text-green-600 hover:bg-green-50"
                 onClick={() => {
                   // Create new asset - for now, just show a message
                   setToast({
                     type: 'info',
                     text: '功能开发中',
                     description: '新增资源槽位功能正在开发中'
                   });
                   setTimeout(() => setToast(null), 3000);
                 }}
               >
                 <Plus className="h-5 w-5" />
               </button>
             </div>

             <ul className="space-y-2">
               {assets.map((asset) => (
                 <li
                   key={asset.key}
                   onClick={() => {
                     setSelectedAssetKey(asset.key);
                     setAssetForm(asset);
                   }}
                   className={`cursor-pointer p-3 rounded-md flex items-center justify-between ${
                     selectedAssetKey === asset.key ? 'bg-green-50 border-l-4 border-green-600' : 'hover:bg-slate-50'
                   }`}
                 >
                   <div>
                     <div className="font-medium">{asset.name}</div>
                     <div className="text-xs text-slate-500">
                       {asset.description || '无描述'}
                     </div>
                   </div>
                   <ChevronRight className="h-4 w-4 text-slate-400" />
                 </li>
               ))}
             </ul>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             {selectedAssetKey ? (
               <>
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
                   <div>
                     <h2 className="text-xl font-semibold">编辑：{assetForm?.name || '背景资源'}</h2>
                     <p className="text-sm text-slate-500">编辑网站背景资源</p>
                   </div>
                   <div>
                     <button
                       className="bg-green-600 text-white px-4 py-2 rounded-md"
                       onClick={handleSaveAsset}
                     >
                       保存更改
                     </button>
                   </div>
                 </div>

                 {/* Card: Basic Info */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">基本信息</h3>
                   <div className="space-y-4">
                     <div>
                       <label className="text-sm text-slate-600">资源名称</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={assetForm?.name ?? ''}
                         onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                       />
                     </div>
                     <div>
                       <label className="text-sm text-slate-600">使用说明</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={assetForm?.description ?? ''}
                         onChange={(e) => setAssetForm({ ...assetForm, description: e.target.value })}
                         placeholder="例如: 推荐尺寸 1920x1080px"
                       />
                     </div>
                   </div>
                 </div>

                 {/* Card: Visual */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">背景图片</h3>
                   <div className="space-y-3">
                     {assetForm?.imageUrl ? (
                       <div className="relative h-48 rounded overflow-hidden">
                         <img src={assetForm.imageUrl} alt="Background" className="w-full h-full object-cover" />
                         <div className="absolute top-2 right-2 flex gap-2">
                           <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                             <RefreshCw className="h-4 w-4 text-blue-600" />
                             <input
                               type="file"
                               accept="image/*"
                               className="hidden"
                               onChange={async (e) => {
                                 const file = e.target.files?.[0];
                                 if (!file) return;
                                 try {
                                   const url = await apiClient.uploadAssetImage(file);
                                   if (url) {
                                     setAssetForm({ ...assetForm, imageUrl: url });
                                   } else {
                                     setToast({
                                       type: 'error',
                                       text: '替换失败',
                                       description: `文件: ${file.name}`
                                     });
                                     setTimeout(() => setToast(null), 3000);
                                   }
                                 } catch (err) {
                                   console.error(err);
                                   setToast({
                                     type: 'error',
                                     text: '替换失败',
                                     description: `文件: ${file.name}`
                                   });
                                   setTimeout(() => setToast(null), 3000);
                                 }
                               }}
                             />
                           </label>
                           <button
                             className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                             onClick={() => {
                               setAssetForm({ ...assetForm, imageUrl: undefined });
                             }}
                             title="删除"
                           >
                             <Trash2 className="h-4 w-4 text-red-600" />
                           </button>
                         </div>
                       </div>
                     ) : (
                       <div className="h-32 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                         <label className="cursor-pointer">
                           上传背景图片
                           <input
                             type="file"
                             accept="image/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               try {
                                 const url = await apiClient.uploadAssetImage(file);
                                 if (url) {
                                   setAssetForm({ ...assetForm, imageUrl: url });
                                 } else {
                                   setToast({
                                     type: 'error',
                                     text: '上传失败',
                                     description: `文件: ${file.name}`
                                   });
                                   setTimeout(() => setToast(null), 3000);
                                 }
                               } catch (err) {
                                 console.error(err);
                                 setToast({
                                   type: 'error',
                                   text: '上传失败',
                                   description: `文件: ${file.name}`
                                 });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             }}
                           />
                         </label>
                       </div>
                     )}
                   </div>
                 </div>

                 {/* Danger Zone - Delete Asset */}
                 {selectedAssetKey && (
                   <div className="mt-8 pt-6 border-t border-red-200">
                     <div className="flex justify-between items-center">
                       <div>
                         <h4 className="text-sm font-medium text-red-600">删除此资源</h4>
                         <p className="text-xs text-slate-500">此操作不可逆，将删除资源及其背景图片。</p>
                       </div>
                       <button
                         className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                         onClick={() => setShowAssetDeleteConfirm(true)}
                       >
                         删除资源
                       </button>
                     </div>
                   </div>
                 )}

                 {/* Asset Delete Confirmation Dialog */}
                 {showAssetDeleteConfirm && (
                   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                     <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                       <h3 className="text-lg font-semibold text-slate-900 mb-2">确认删除？</h3>
                       <p className="text-sm text-slate-600 mb-6">
                         这将永久删除该网站资源及背景图片。此操作不可逆。
                       </p>
                       <div className="flex justify-end gap-3">
                         <button
                           className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                           onClick={() => setShowAssetDeleteConfirm(false)}
                         >
                           取消
                         </button>
                         <button
                           className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                           onClick={handleDeleteAsset}
                         >
                           删除
                         </button>
                       </div>
                     </div>
                   </div>
                 )}
               </>
             ) : (
               <div className="bg-white rounded-xl border p-8 shadow-sm flex flex-col items-center justify-center text-center h-96">
                 <MousePointerClick className="h-16 w-16 text-slate-300 mb-4" />
                 <h3 className="text-lg font-medium text-slate-600 mb-2">请在左侧选择背景资源进行编辑</h3>
                 <p className="text-sm text-slate-500">点击左侧的资源列表项来开始编辑</p>
               </div>
             )}
           </main>
         </div>
       )}

       {activeTab === 'footer' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">页脚配置</h3>
             </div>

             <div className="space-y-2">
               <div className="cursor-pointer p-3 rounded-md bg-green-50 border-l-4 border-green-600">
                 <div className="font-medium">通用页脚配置</div>
                 <div className="text-xs text-slate-500 mt-1">
                   版权信息、联系方式、二维码等
                 </div>
               </div>
             </div>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
               <div>
                 <h2 className="text-xl font-semibold">页脚设置</h2>
                 <p className="text-sm text-slate-500">配置网站页脚显示信息</p>
               </div>
               <div>
                 <button
                   className="bg-green-600 text-white px-4 py-2 rounded-md"
                   onClick={handleSaveFooter}
                 >
                   保存页脚设置
                 </button>
               </div>
             </div>

            {/* Card 0: Basic Info */}
            <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Globe className="h-4 w-4" />
                基本信息
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-slate-600">站点名称</label>
                  <input
                    className="mt-1 block w-full border rounded-md px-3 py-2"
                    value={footerForm?.siteName ?? ''}
                    onChange={(e) => setFooterForm(prev => ({ ...prev, siteName: e.target.value }))}
                    placeholder="AZCTEA"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-600">Logo 上传</label>
                  <div className="mt-2">
                    {footerForm?.logoUrl ? (
                      <div className="relative w-24 h-24 rounded border overflow-hidden group">
                        <img src={footerForm.logoUrl} alt="Footer Logo" className="w-full h-full object-contain" />
                        <div className="absolute top-1 right-1 flex gap-1">
                          <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                            <RefreshCw className="h-3 w-3 text-blue-600" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                try {
                                  const url = await apiClient.uploadFile(file, 'footer-logo');
                                  if (url) {
                                    setFooterForm(prev => ({ ...prev, logoUrl: url }));
                                  } else {
                                    setToast({
                                      type: 'error',
                                      text: '上传失败',
                                      description: `文件: ${file.name}`
                                    });
                                    setTimeout(() => setToast(null), 3000);
                                  }
                                } catch (err) {
                                  console.error(err);
                                  setToast({
                                    type: 'error',
                                    text: '上传失败',
                                    description: `文件: ${file.name}`
                                  });
                                  setTimeout(() => setToast(null), 3000);
                                }
                              }}
                            />
                          </label>
                          <button
                            className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => {
                              setFooterForm(prev => ({ ...prev, logoUrl: undefined }));
                            }}
                            title="删除"
                          >
                            <Trash2 className="h-3 w-3 text-red-600" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                        <label className="cursor-pointer text-center">
                          <Upload className="h-6 w-6 mx-auto mb-1" />
                          <span className="text-xs">上传Logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await apiClient.uploadFile(file, 'footer-logo');
                                if (url) {
                                  setFooterForm(prev => ({ ...prev, logoUrl: url }));
                                } else {
                                  setToast({
                                    type: 'error',
                                    text: '上传失败',
                                    description: `文件: ${file.name}`
                                  });
                                  setTimeout(() => setToast(null), 3000);
                                }
                              } catch (err) {
                                console.error(err);
                                setToast({
                                  type: 'error',
                                  text: '上传失败',
                                  description: `文件: ${file.name}`
                                });
                                setTimeout(() => setToast(null), 3000);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 0.5: Social Media */}
            <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Share2 className="h-4 w-4" />
                  社交媒体
                </h3>
                <button
                  className="inline-flex items-center px-3 py-1 rounded-md text-green-600 hover:bg-green-50 text-sm"
                  onClick={() => {
                    const newLink: SocialLink = { name: '', url: '', iconUrl: '' };
                    setFooterForm(prev => ({
                      ...prev,
                      socialLinks: [...(prev?.socialLinks || []), newLink]
                    }));
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  添加链接
                </button>
              </div>
              <div className="space-y-3">
                {(Array.isArray(footerForm?.socialLinks) ? footerForm.socialLinks : []).map((link, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 border rounded-md">
                    {/* Icon Upload */}
                    <div className="flex-shrink-0">
                      {link.iconUrl ? (
                        <div className="relative w-10 h-10 rounded border overflow-hidden group">
                          <img src={link.iconUrl} alt="Social Icon" className="w-full h-full object-contain" />
                          <div className="absolute -top-1 -right-1 flex gap-1">
                            <label className="bg-white p-0.5 rounded-full shadow-sm cursor-pointer" title="替换">
                              <RefreshCw className="h-3 w-3 text-blue-600" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  try {
                                    const url = await apiClient.uploadFile(file, 'footer-social');
                                    if (url) {
                                      setFooterForm(prev => {
                                        const socialLinks = [...(prev?.socialLinks || [])];
                                        socialLinks[index] = { ...socialLinks[index], iconUrl: url };
                                        return { ...prev, socialLinks };
                                      });
                                    }
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded border-dashed border border-slate-300 flex items-center justify-center">
                          <label className="cursor-pointer">
                            <Plus className="h-4 w-4 text-slate-400" />
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                try {
                                  const url = await apiClient.uploadFile(file, 'footer-social');
                                  if (url) {
                                    setFooterForm(prev => {
                                      const socialLinks = [...(prev?.socialLinks || [])];
                                      socialLinks[index] = { ...socialLinks[index], iconUrl: url };
                                      return { ...prev, socialLinks };
                                    });
                                  }
                                } catch (err) {
                                  console.error(err);
                                }
                              }}
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Name Input */}
                    <div className="flex-1">
                      <input
                        className="block w-full border rounded px-2 py-1 text-sm"
                        placeholder="平台名称"
                        value={link.name}
                        onChange={(e) => {
                          setFooterForm(prev => {
                            const socialLinks = [...(prev?.socialLinks || [])];
                            socialLinks[index] = { ...socialLinks[index], name: e.target.value };
                            return { ...prev, socialLinks };
                          });
                        }}
                      />
                    </div>

                    {/* URL Input */}
                    <div className="flex-1">
                      <input
                        className="block w-full border rounded px-2 py-1 text-sm"
                        placeholder="https://..."
                        value={link.url}
                        onChange={(e) => {
                          setFooterForm(prev => {
                            const socialLinks = [...(prev?.socialLinks || [])];
                            socialLinks[index] = { ...socialLinks[index], url: e.target.value };
                            return { ...prev, socialLinks };
                          });
                        }}
                      />
                    </div>

                    {/* Remove Button */}
                    <button
                      className="flex-shrink-0 p-1 text-red-600 hover:bg-red-50 rounded"
                      onClick={() => {
                        setFooterForm(prev => ({
                          ...prev,
                          socialLinks: (prev?.socialLinks || []).filter((_, i) => i !== index)
                        }));
                      }}
                      title="删除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                {(footerForm?.socialLinks || []).length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    暂无社交媒体链接，点击上方按钮添加
                  </div>
                )}
              </div>
            </div>

            {/* Card 1: Legal & Copyright */}
            <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <FileText className="h-4 w-4" />
                 版权与备案
               </h3>
               <div className="space-y-4">
                 <div>
                   <label className="text-sm text-slate-600">版权信息</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.copyright ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, copyright: e.target.value })}
                     placeholder="© 2025 AZCTEA. All rights reserved."
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600">ICP 备案号</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.icp ?? ''}
                     onChange={(e) => setFooterForm(prev => ({ ...prev, icp: e.target.value }))}
                     placeholder="浙ICP备xxxxxxxx号"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600">公安备案 (可选)</label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.police ?? ''}
                     onChange={(e) => setFooterForm(prev => ({ ...prev, police: e.target.value }))}
                     placeholder="浙公网安备xxxxxxxxxxxx号"
                   />
                 </div>
               </div>
             </div>

             {/* Card 2: Contact Info */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <Phone className="h-4 w-4" />
                 联系方式
               </h3>
               <div className="space-y-4">
                 <div>
                   <label className="text-sm text-slate-600 flex items-center gap-1">
                     <Phone className="h-3 w-3" />
                     电话
                   </label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.phone ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, phone: e.target.value })}
                     placeholder="400-123-4567"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 flex items-center gap-1">
                     <Mail className="h-3 w-3" />
                     邮箱
                   </label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.email ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, email: e.target.value })}
                     placeholder="contact@azctea.com"
                   />
                 </div>
                 <div>
                   <label className="text-sm text-slate-600 flex items-center gap-1">
                     <MapPin className="h-3 w-3" />
                     地址
                   </label>
                   <input
                     className="mt-1 block w-full border rounded-md px-3 py-2"
                     value={footerForm?.address ?? ''}
                     onChange={(e) => setFooterForm({ ...footerForm, address: e.target.value })}
                     placeholder="浙江省杭州市西湖区"
                   />
                 </div>
               </div>
             </div>

             {/* Card 3: QR Code */}
             <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
               <h3 className="font-semibold mb-3 flex items-center gap-2">
                 <QrCode className="h-4 w-4" />
                 二维码设置
               </h3>
               <div className="space-y-3">
                 {footerForm?.qrCodeUrl ? (
                   <div className="relative h-48 rounded overflow-hidden">
                     <img src={footerForm.qrCodeUrl} alt="Footer QR Code" className="w-full h-full object-contain" />
                     <div className="absolute top-2 right-2 flex gap-2">
                       <label className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" title="替换">
                         <RefreshCw className="h-4 w-4 text-blue-600" />
                         <input
                           type="file"
                           accept="image/*"
                           className="hidden"
                           onChange={async (e) => {
                             const file = e.target.files?.[0];
                             if (!file) return;
                             try {
                               const url = await apiClient.uploadFooterQRCode(file);
                               if (url) {
                                 setFooterForm({ ...footerForm, qrCodeUrl: url });
                               } else {
                                 setToast({
                                   type: 'error',
                                   text: '替换失败',
                                   description: `文件: ${file.name}`
                                 });
                                 setTimeout(() => setToast(null), 3000);
                               }
                             } catch (err) {
                               console.error(err);
                               setToast({
                                 type: 'error',
                                 text: '替换失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                           }}
                         />
                       </label>
                       <button
                         className="bg-white p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                         onClick={() => {
                           setFooterForm({ ...footerForm, qrCodeUrl: undefined });
                         }}
                         title="删除"
                       >
                         <Trash2 className="h-4 w-4 text-red-600" />
                       </button>
                     </div>
                   </div>
                 ) : (
                   <div className="h-32 rounded border-dashed border-2 border-slate-200 flex items-center justify-center text-slate-400">
                     <label className="cursor-pointer">
                       上传二维码图片
                       <input
                         type="file"
                         accept="image/*"
                         className="hidden"
                         onChange={async (e) => {
                           const file = e.target.files?.[0];
                           if (!file) return;
                           try {
                             const url = await apiClient.uploadFooterQRCode(file);
                             if (url) {
                               setFooterForm({ ...footerForm, qrCodeUrl: url });
                             } else {
                               setToast({
                                 type: 'error',
                                 text: '上传失败',
                                 description: `文件: ${file.name}`
                               });
                               setTimeout(() => setToast(null), 3000);
                             }
                           } catch (err) {
                             console.error(err);
                             setToast({
                               type: 'error',
                               text: '上传失败',
                               description: `文件: ${file.name}`
                             });
                             setTimeout(() => setToast(null), 3000);
                           }
                         }}
                       />
                     </label>
                   </div>
                 )}
               </div>
             </div>
           </main>
         </div>
       )}

       {activeTab === 'categories' && (
         <div className="lg:flex lg:space-x-6">
           {/* Left Sidebar */}
           <aside className="lg:w-1/4 bg-white rounded-xl border p-4 shadow-sm">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold">茶叶品类列表</h3>
               <button
                 className="inline-flex items-center p-2 rounded-md text-green-600 hover:bg-green-50"
                 onClick={() => {
                   // new category - use template
                   setSelectedCategoryId('new');
                   setCategoryForm({
                     id: 'new',
                     name: '',
                     description: '',
                     harvestPeriod: '',
                     yieldPercentage: 0,
                     sortOrder: 0,
                     // Sensory Profile Fields - initialized as empty
                     aromaType: '',
                     aromaIntensity: '',
                     tasteInitial: '',
                     tasteAfter: '',
                     brewCount: '',
                     brewTemp: '',
                     brewTime: '',
                   });
                 }}
               >
                 <Plus className="h-5 w-5" />
               </button>
             </div>

             <ul className="space-y-2">
               {categories.map((category) => (
                 <li
                   key={category.id}
                   onClick={() => {
                     setSelectedCategoryId(category.id);
                     setCategoryForm({
                       ...category,
                       // Convert empty strings to undefined for icon fields
                       aromaIcon: category.aromaIcon || undefined,
                       tasteIcon: category.tasteIcon || undefined,
                       brewIcon: category.brewIcon || undefined,
                       enduranceIcon: category.enduranceIcon || undefined,
                     });
                   }}
                   className={`cursor-pointer p-3 rounded-md flex items-center justify-between ${
                     selectedCategoryId === category.id ? 'bg-green-50 border-l-4 border-green-600' : 'hover:bg-slate-50'
                   }`}
                 >
                   <div>
                     <div className="font-medium">{category.name}</div>
                     <div className="text-xs text-slate-500">
                       产量 {category.yieldPercentage}%
                     </div>
                   </div>
                   <ChevronRight className="h-4 w-4 text-slate-400" />
                 </li>
               ))}
             </ul>
           </aside>

           {/* Right Editor */}
           <main className="lg:w-3/4 mt-4 lg:mt-0">
             {selectedCategoryId ? (
               <>
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4 flex items-center justify-between">
                   <div>
                     <h2 className="text-xl font-semibold">编辑：{categoryForm?.name || '新建茶叶品类'}</h2>
                     <p className="text-sm text-slate-500">编辑茶叶品类信息</p>
                   </div>
                   <div>
                     <button
                       className="bg-green-600 text-white px-4 py-2 rounded-md"
                       onClick={handleSaveCategory}
                     >
                       保存更改
                     </button>
                   </div>
                 </div>

                 {/* Card: Basic Info */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">基本信息</h3>
                   <div className="space-y-4">
                     <div>
                       <label className="text-sm text-slate-600">品类名称</label>
                       <input
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.name ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                       />
                     </div>

                     {/* Badge Input */}
                     <div>
                       <div className="flex items-center gap-1.5 mb-2">
                         <label className="text-sm font-medium text-slate-700">推荐角标</label>
                         <InfoPopover label="" content={BadgeStrategyHelp} />
                       </div>
                       <input
                         type="text"
                         className="mt-1 block w-full max-w-md border rounded-md px-3 py-2"
                         value={categoryForm?.badge ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, badge: e.target.value })}
                         placeholder="如: 当季 / 稀缺 / 入门友好"
                       />
                       <p className="text-xs text-slate-400 mt-1">显示在品类卡片右上角的短标签 (建议2-4字)</p>
                     </div>

                     <div>
                       <label className="text-sm text-slate-600">品类描述</label>
                       <textarea
                         className="mt-1 block w-full border rounded-md px-3 py-2 h-24"
                         value={categoryForm?.description ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                         placeholder="描述茶叶品类的特点..."
                       />
                     </div>

                     {/* Sensory Profile Fields - Integrated into Basic Info */}
                     <div className="border-t border-slate-100 my-6 pt-4">
                       <span className="text-sm font-bold text-slate-700 block mb-4">感官特征</span>

                       {/* Aroma */}
                       <div className="mb-4 border p-4 rounded-lg bg-slate-50/50">
                         <div className="flex justify-between items-center mb-3">
                           <div className="flex items-center gap-2">
                             <h4 className="text-sm font-bold text-slate-700">香型配置</h4>
                             {/* Icon Preview / Upload Logic */}
                             {categoryForm.aromaIcon ? (
                               <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                 <span className="text-[10px] text-slate-500">当前图标:</span>
                                 <div className="relative w-6 h-6 group">
                                   <img
                                     src={categoryForm.aromaIcon}
                                     alt="icon"
                                     className="w-full h-full object-contain"
                                   />
                                 </div>
                                 <button
                                   onClick={handleRemoveAromaIcon}
                                   className="text-slate-400 hover:text-red-500 transition-colors"
                                   title="移除图标"
                                 >
                                   <XCircle className="w-4 h-4" />
                                 </button>
                               </div>
                             ) : (
                               <div className="w-8 h-8 relative opacity-50 hover:opacity-100 transition-opacity">
                                 <input
                                   type="file"
                                   accept="image/*"
                                   onChange={async (e) => {
                                     const file = e.target.files?.[0];
                                     if (file) {
                                       await handleUploadAromaIcon(file);
                                     }
                                   }}
                                   className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                 />
                                 <div className="w-full h-full border-2 border-dashed border-slate-300 rounded flex items-center justify-center bg-white hover:bg-slate-50 transition-colors">
                                   <Upload className="w-3 h-3 text-slate-400" />
                                 </div>
                               </div>
                             )}
                           </div>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1">
                             <div className="flex items-center gap-1.5 mb-1">
                               <span className="text-xs text-slate-500">香气类型</span>
                               <InfoPopover label="" content={AromaTypeHelp} />
                             </div>
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.aromaType ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, aromaType: e.target.value })}
                               placeholder="如: 栗香"
                             />
                           </div>
                           <div className="space-y-1">
                             <div className="flex items-center gap-1.5 mb-1">
                               <span className="text-xs text-slate-500">强度等级</span>
                               <InfoPopover label="" content={AromaIntensityHelp} />
                             </div>
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.aromaIntensity ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, aromaIntensity: e.target.value })}
                               placeholder="如: 显"
                             />
                           </div>
                         </div>
                       </div>

                       {/* Taste */}
                       <div className="mb-4 border p-4 rounded-lg bg-slate-50/50">
                         <div className="flex justify-between items-center mb-3">
                           <div className="flex items-center gap-2">
                             <h4 className="text-sm font-bold text-slate-700">滋味特征</h4>
                             {/* Icon Preview / Upload Logic */}
                             {categoryForm.tasteIcon ? (
                               <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                 <span className="text-[10px] text-slate-500">当前图标:</span>
                                 <div className="relative w-6 h-6 group">
                                   <img
                                     src={categoryForm.tasteIcon}
                                     alt="icon"
                                     className="w-full h-full object-contain"
                                   />
                                 </div>
                                 <button
                                   onClick={handleRemoveTasteIcon}
                                   className="text-slate-400 hover:text-red-500 transition-colors"
                                   title="移除图标"
                                 >
                                   <XCircle className="w-4 h-4" />
                                 </button>
                               </div>
                             ) : (
                               <div className="w-8 h-8 relative opacity-50 hover:opacity-100 transition-opacity">
                                 <input
                                   type="file"
                                   accept="image/*"
                                   onChange={async (e) => {
                                     const file = e.target.files?.[0];
                                     if (file) {
                                       await handleUploadTasteIcon(file);
                                     }
                                   }}
                                   className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                 />
                                 <div className="w-full h-full border-2 border-dashed border-slate-300 rounded flex items-center justify-center bg-white hover:bg-slate-50 transition-colors">
                                   <Upload className="w-3 h-3 text-slate-400" />
                                 </div>
                               </div>
                             )}
                           </div>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1">
                             <div className="flex items-center gap-1.5 mb-1">
                               <span className="text-xs text-slate-500">入口主感</span>
                               <InfoPopover label="" content={TasteInitialHelp} />
                             </div>
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.tasteInitial ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, tasteInitial: e.target.value })}
                               placeholder="如: 鲜爽"
                             />
                           </div>
                           <div className="space-y-1">
                             <div className="flex items-center gap-1.5 mb-1">
                               <span className="text-xs text-slate-500">回味收口</span>
                               <InfoPopover label="" content={TasteAfterHelp} />
                             </div>
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.tasteAfter ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, tasteAfter: e.target.value })}
                               placeholder="如: 回甘快"
                             />
                           </div>
                         </div>
                       </div>

                       {/* Brewing */}
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="border p-4 rounded-lg bg-slate-50/50">
                           <div className="flex justify-between items-center mb-2">
                             <div className="flex items-center gap-2">
                               <InfoPopover label="冲泡参数" content={BrewHelp} />
                               {/* Icon Preview / Upload Logic */}
                               {categoryForm.brewIcon ? (
                                 <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                   <span className="text-[10px] text-slate-500">当前图标:</span>
                                   <div className="relative w-6 h-6 group">
                                     <img
                                       src={categoryForm.brewIcon}
                                       alt="icon"
                                       className="w-full h-full object-contain"
                                     />
                                   </div>
                                   <button
                                     onClick={handleRemoveBrewIcon}
                                     className="text-slate-400 hover:text-red-500 transition-colors"
                                     title="移除图标"
                                   >
                                     <XCircle className="w-4 h-4" />
                                   </button>
                                 </div>
                               ) : (
                                 <div className="w-8 h-8 relative opacity-50 hover:opacity-100 transition-opacity">
                                   <input
                                     type="file"
                                     accept="image/*"
                                     onChange={async (e) => {
                                       const file = e.target.files?.[0];
                                       if (file) {
                                         await handleUploadBrewIcon(file);
                                       }
                                     }}
                                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                   />
                                   <div className="w-full h-full border-2 border-dashed border-slate-300 rounded flex items-center justify-center bg-white hover:bg-slate-50 transition-colors">
                                     <Upload className="w-3 h-3 text-slate-400" />
                                   </div>
                                 </div>
                               )}
                             </div>
                           </div>
                           <div className="grid grid-cols-2 gap-2 mt-2">
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.brewTemp ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, brewTemp: e.target.value })}
                               placeholder="温度 (85℃)"
                             />
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.brewTime ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, brewTime: e.target.value })}
                               placeholder="时间 (30s)"
                             />
                           </div>
                         </div>
                         <div className="border p-4 rounded-lg bg-slate-50/50">
                           <div className="flex justify-between items-center mb-2">
                             <div className="flex items-center gap-2">
                               <InfoPopover label="耐泡度" content={<p>如: 4泡+, 7泡+</p>} />
                               {/* Icon Preview / Upload Logic */}
                               {categoryForm.enduranceIcon ? (
                                 <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                                   <span className="text-[10px] text-slate-500">当前图标:</span>
                                   <div className="relative w-6 h-6 group">
                                     <img
                                       src={categoryForm.enduranceIcon}
                                       alt="icon"
                                       className="w-full h-full object-contain"
                                     />
                                   </div>
                                   <button
                                     onClick={handleRemoveEnduranceIcon}
                                     className="text-slate-400 hover:text-red-500 transition-colors"
                                     title="移除图标"
                                   >
                                     <XCircle className="w-4 h-4" />
                                   </button>
                                 </div>
                               ) : (
                                 <div className="w-8 h-8 relative opacity-50 hover:opacity-100 transition-opacity">
                                   <input
                                     type="file"
                                     accept="image/*"
                                     onChange={async (e) => {
                                       const file = e.target.files?.[0];
                                       if (file) {
                                         await handleUploadEnduranceIcon(file);
                                       }
                                     }}
                                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                   />
                                   <div className="w-full h-full border-2 border-dashed border-slate-300 rounded flex items-center justify-center bg-white hover:bg-slate-50 transition-colors">
                                     <Upload className="w-3 h-3 text-slate-400" />
                                   </div>
                                 </div>
                               )}
                             </div>
                           </div>
                           <div className="mt-2">
                             <input
                               type="text"
                               className="w-full p-2 border border-gray-300 rounded text-sm"
                               value={categoryForm?.brewCount ?? ''}
                               onChange={(e) => setCategoryForm({ ...categoryForm, brewCount: e.target.value })}
                               placeholder="如: 4泡+"
                             />
                           </div>
                         </div>
                       </div>
                     </div>
                   </div>
                 </div>

                 {/* 封面图片配置 (New Layout) */}
                 <div className="mb-6 border p-4 rounded-lg bg-white shadow-sm">
                   <div className="flex justify-between items-center mb-4">
                     <h4 className="text-sm font-bold text-slate-800">封面图片</h4>
                     {categoryForm.imageUrl && (
                       <button
                         onClick={() => setCategoryForm(prev => ({ ...prev, imageUrl: '' }))}
                         className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
                       >
                         <XCircle className="w-3.5 h-3.5" />
                         删除图片
                       </button>
                     )}
                   </div>

                   <div className="flex gap-4 h-48"> {/* Fixed height for consistency */}

                     {/* LEFT: Preview Area (Flex-1 to take available space) */}
                     <div className="flex-1 bg-slate-100 rounded-lg border-2 border-dashed border-slate-200 overflow-hidden relative group">
                       {categoryForm.imageUrl ? (
                         <img
                           src={categoryForm.imageUrl}
                           alt="Cover Preview"
                           className="w-full h-full object-cover"
                         />
                       ) : (
                         <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                           <ImageIcon className="w-10 h-10 opacity-50" />
                           <span className="text-xs">暂无图片 (建议 4:3 或 16:9)</span>
                         </div>
                       )}
                     </div>

                     {/* RIGHT: Upload Button Area (Fixed Width) */}
                     <div className="w-32 flex flex-col gap-2 shrink-0">
                       <div className="relative h-full">
                         {/* The Uploader overlays this button visually or acts as the trigger */}
                         <ImageUpload
                           type="cover"
                           value={categoryForm.imageUrl ? [categoryForm.imageUrl] : []}
                           onChange={(urls) => setCategoryForm(prev => ({ ...prev, imageUrl: urls[0] }))}
                           maxFiles={1}
                           className="w-full h-full" // Make dropzone fill this column
                         />

                         {/* Visual "Button" Overlay (Optional, if ImageUpload doesn't have a good default UI) */}
                         <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors">
                           <Upload className="w-6 h-6 mb-1" />
                           <span className="text-xs font-medium">
                             {categoryForm.imageUrl ? '替换图片' : '上传图片'}
                           </span>
                         </div>
                       </div>
                     </div>
                   </div>
                 </div>

                 {/* Card: Details */}
                 <div className="bg-white rounded-xl border p-4 shadow-sm mb-4">
                   <h3 className="font-semibold mb-3">品类详情</h3>
                   <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="text-sm text-slate-600">采摘时期</label>
                       <div className="flex gap-2 mt-1">
                         <input
                           className="flex-1 border rounded-md px-3 py-2"
                           value={categoryForm?.harvestPeriod ?? ''}
                           onChange={(e) => setCategoryForm({ ...categoryForm, harvestPeriod: e.target.value })}
                           placeholder="例如: 3.20-4.4"
                         />
                         {/* Harvest Icon Preview/Upload */}
                         {categoryForm.harvestIcon ? (
                           <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                             <span className="text-[10px] text-slate-500">图标:</span>
                             <div className="relative w-6 h-6 group">
                               <img
                                 src={categoryForm.harvestIcon}
                                 alt="harvest icon"
                                 className="w-full h-full object-contain"
                               />
                             </div>
                             <button
                               onClick={() => setCategoryForm(prev => ({ ...prev, harvestIcon: undefined }))}
                               className="text-slate-400 hover:text-red-500 transition-colors"
                               title="移除图标"
                             >
                               <XCircle className="w-4 h-4" />
                             </button>
                           </div>
                         ) : (
                           <div className="w-8 h-8 relative opacity-50 hover:opacity-100 transition-opacity">
                             <input
                               type="file"
                               accept="image/*"
                               onChange={async (e) => {
                                 const file = e.target.files?.[0];
                                 if (file) {
                                   try {
                                     const iconUrl = await uploadCategoryIcon(file);
                                     if (iconUrl) {
                                       setCategoryForm(prev => ({ ...prev, harvestIcon: iconUrl }));
                                     }
                                   } catch (err) {
                                     console.error('Upload harvest icon failed:', err);
                                   }
                                 }
                               }}
                               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                             />
                             <div className="w-full h-full border-2 border-dashed border-slate-300 rounded flex items-center justify-center bg-white hover:bg-slate-50 transition-colors">
                               <Upload className="w-3 h-3 text-slate-400" />
                             </div>
                           </div>
                         )}
                       </div>
                     </div>
                     <div>
                       <label className="text-sm text-slate-600">产量百分比 (%)</label>
                       <input
                         type="number"
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.yieldPercentage ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, yieldPercentage: Number(e.target.value) || 0 })}
                         placeholder="7"
                         min="0"
                         max="100"
                       />
                     </div>
                     <div className="col-span-2">
                       <label className="text-sm text-slate-600">排序顺序</label>
                       <input
                         type="number"
                         className="mt-1 block w-full border rounded-md px-3 py-2"
                         value={categoryForm?.sortOrder ?? ''}
                         onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: Number(e.target.value) || 0 })}
                         placeholder="0"
                         min="0"
                       />
                     </div>
                   </div>
                 </div>


                 {/* Danger Zone - Delete Category */}
                 {selectedCategoryId && selectedCategoryId !== 'new' && (
                   <div className="mt-8 pt-6 border-t border-red-200">
                     <div className="flex justify-between items-center">
                       <div>
                         <h4 className="text-sm font-medium text-red-600">删除此茶叶品类</h4>
                         <p className="text-xs text-slate-500">此操作不可逆，将删除品类及其封面图片。</p>
                       </div>
                       <button
                         className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                         onClick={() => setShowCategoryDeleteConfirm(true)}
                       >
                         删除品类
                       </button>
                     </div>
                   </div>
                 )}

                 {/* Category Delete Confirmation Dialog */}
                 {showCategoryDeleteConfirm && (
                   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                     <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                       <h3 className="text-lg font-semibold text-slate-900 mb-2">确认删除？</h3>
                       <p className="text-sm text-slate-600 mb-6">
                         这将永久删除该茶叶品类及封面图片。此操作不可逆。
                       </p>
                       <div className="flex justify-end gap-3">
                         <button
                           className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800"
                           onClick={() => setShowCategoryDeleteConfirm(false)}
                         >
                           取消
                         </button>
                         <button
                           className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                           onClick={handleDeleteCategory}
                         >
                           删除
                         </button>
                       </div>
                     </div>
                   </div>
                 )}
               </>
             ) : (
               <div className="bg-white rounded-xl border p-8 shadow-sm flex flex-col items-center justify-center text-center h-96">
                 <MousePointerClick className="h-16 w-16 text-slate-300 mb-4" />
                 <h3 className="text-lg font-medium text-slate-600 mb-2">请在左侧选择茶叶品类进行编辑</h3>
                 <p className="text-sm text-slate-500">点击左侧的品类列表项来开始编辑</p>
               </div>
             )}
           </main>
         </div>
       )}
     </div>
   );
 }


